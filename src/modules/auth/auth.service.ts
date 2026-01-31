import { User } from '@/common/entity/user.entity'
import { AuthTokenRepository } from '@/common/repository/auth-token.repo'
import { UserRepository } from '@/common/repository/user.repo'
import { CustomHttpException } from '@/common/response/custom-http-exception'
import { ErrorCode } from '@/common/response/error-definitions'
import { CodeService } from '@/modules/code/code.service'
import { UserService } from '@/modules/user/user.service'
import { Inject, Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import * as bcrypt from 'bcrypt'
import { Transactional } from 'typeorm-transactional'
import { v4 as uuidv4 } from 'uuid'
import { AuthEmailService } from './auth.email.service'
import { AUTH_MODULE_OPTIONS, AuthModuleOptions, AuthPayload } from './auth.interface'
import { AuthEmailVerifyReqDto, AuthResendEmailVerifyReqDto } from './dto/auth.email-verify.dto'
import { AuthRefreshReqDto } from './dto/auth.login.dto'
import { AuthForgotPasswordReqDto, AuthResetPasswordReqDto } from './dto/auth.password.dto'
import { AuthEmailRegisterReqDto } from './dto/auth.register.dto'

@Injectable()
export class AuthService {
  constructor(
    @Inject(AUTH_MODULE_OPTIONS)
    private readonly authModuleOptions: AuthModuleOptions,
    private readonly jwtService: JwtService,
    private readonly userRepository: UserRepository,
    private readonly authTokenRepository: AuthTokenRepository,
    private readonly authEmailService: AuthEmailService,
    private readonly userService: UserService,
    private readonly codeService: CodeService,
  ) {}

  async validateAccessToken(accessToken: string) {
    try {
      return await this.jwtService.verifyAsync<AuthPayload>(accessToken, {
        secret: this.authModuleOptions.sessionJwtSecretKey,
      })
    } catch (err) {
      throw new CustomHttpException(ErrorCode.SESSION_EXPIRED)
    }
  }

  // 이메일 회원가입
  async emailRegister(registerDto: AuthEmailRegisterReqDto) {
    // 이메일 중복 확인
    const existingUser = await this.userRepository.findOne({
      where: { email: registerDto.email },
    })

    if (existingUser) {
      throw new CustomHttpException(ErrorCode.VALIDATION, { message: '이미 가입된 이메일입니다.' })
    }

    // 닉네임 중복 확인
    const existingNickname = await this.userRepository.findOne({
      where: { nickname: registerDto.nickname },
    })

    if (existingNickname) {
      throw new CustomHttpException(ErrorCode.NICKNAME_ALREADY_EXISTS)
    }

    // 비밀번호 해싱
    const hashedPassword = await bcrypt.hash(registerDto.password, 10)

    // 이메일 인증 토큰 생성
    const verificationToken = uuidv4()
    const verificationExpiresAt = new Date()
    verificationExpiresAt.setHours(verificationExpiresAt.getHours() + 24) // 24시간 후 만료

    // 사용자 생성 (트랜잭션 내부)
    const savedUser = await this.createUserWithTransaction({
      email: registerDto.email,
      password: hashedPassword,
      nickname: registerDto.nickname,
      phone: registerDto.phone,
      name: registerDto.name || null,
      gender: registerDto.gender || null,
      birthday: registerDto.birthday ? new Date(registerDto.birthday) : null,
      emailVerified: false,
      emailVerificationToken: verificationToken,
      emailVerificationExpiresAt: verificationExpiresAt,
    })

    // 이메일 인증 메일 발송 (트랜잭션 밖에서 처리)
    try {
      if (savedUser.email) {
        await this.authEmailService.sendEmailVerification(
          savedUser.email,
          verificationToken,
          savedUser.name || undefined,
        )
      }
    } catch (error) {
      // 이메일 발송 실패해도 회원가입은 성공으로 처리
    }

    return {
      message: '회원가입이 완료되었습니다. 이메일 인증을 완료해주세요.',
      userId: savedUser.id,
    }
  }

  @Transactional()
  private async createUserWithTransaction(userData: Partial<User>): Promise<User> {
    const user = this.userRepository.create(userData)
    return await this.userRepository.save(user)
  }

  // OAuth 로그인 (카카오 OAuth 플로우용)
  @Transactional()
  async signInWithOAuth(oauthUser: {
    provider: 'kakao'
    providerId: string
    email: string | null
    nickname: string | null
    profileImage: string | null
    phone: string | null
    kakaoAccessToken: string
    kakaoRefreshToken: string
    kakaoProfile: any
    referredByCode?: string | null
    gender?: string | null
  }) {
    const kakaoId = oauthUser.providerId

    // AuthToken에서 사용자 찾기
    let authToken = await this.authTokenRepository.findOne({
      where: {
        providerType: 'kakao',
        providerUserId: kakaoId,
      },
    })

    let user: User | null = null

    if (authToken) {
      // 기존 사용자
      user = await this.userRepository.findOne({
        where: { id: authToken.userId },
      })

      if (!user) {
        throw new CustomHttpException(ErrorCode.AUTH_USER_NOT_FOUND)
      }

      // AuthToken 업데이트
      authToken.providerDataJson = oauthUser.kakaoProfile
      await this.authTokenRepository.save(authToken)
    } else {
      // 신규 사용자 - 자동 회원가입
      // 이메일이 있고, 이미 가입된 이메일인지 확인
      if (oauthUser.email) {
        const existingUser = await this.userRepository.findOne({
          where: { email: oauthUser.email },
        })

        if (existingUser) {
          throw new CustomHttpException(ErrorCode.VALIDATION, { message: '이미 가입된 이메일입니다.' })
        }
      }

      // 닉네임 생성 (카카오 닉네임 사용, 없으면 providerId 기반)
      const nickname = oauthUser.nickname || `kakao_${kakaoId.slice(0, 8)}`

      // 닉네임 중복 확인 및 처리
      let finalNickname = nickname
      let nicknameExists = await this.userRepository.findOne({
        where: { nickname: finalNickname },
      })

      let counter = 1
      while (nicknameExists) {
        finalNickname = `${nickname}_${counter}`
        nicknameExists = await this.userRepository.findOne({
          where: { nickname: finalNickname },
        })
        counter++
      }

      // 레퍼럴 코드 검증 및 초대한 사람 조회
      let referrerUser: User | null = null
      if (oauthUser.referredByCode) {
        referrerUser = await this.userRepository.findOne({
          where: {},
        })

        if (!referrerUser) {
          throw new CustomHttpException(ErrorCode.VALIDATION, {
            message: '유효하지 않은 레퍼럴 코드입니다.',
          })
        }
      }

      // 사용자 생성
      user = await this.userRepository
        .create({
          email: oauthUser.email || null,
          nickname: finalNickname,
          name: oauthUser.nickname || null,
          phone: oauthUser.phone || null,
          gender: oauthUser.gender || null,
          birthday: null,
          emailVerified: !!oauthUser.email, // 카카오 이메일이 있으면 인증된 것으로 간주
        })
        .save()

      // AuthToken 생성
      authToken = this.authTokenRepository.create({
        userId: user.id,
        providerType: 'kakao',
        providerUserId: kakaoId,
        providerDataJson: oauthUser.kakaoProfile,
        refreshToken: '', // 임시 값, generateTokens에서 업데이트됨
        expiredAt: null,
      })

      await this.authTokenRepository.save(authToken)
    }

    // user가 null이면 에러 (이미 위에서 체크했지만 타입 안전성을 위해)
    if (!user) {
      throw new CustomHttpException(ErrorCode.AUTH_USER_NOT_FOUND)
    }

    // 토큰 생성
    return await this.generateTokens(user, 'kakao')
  }

  // 비밀번호 찾기 (이메일 발송)
  async forgotPassword(forgotPasswordDto: AuthForgotPasswordReqDto) {
    const user = await this.userRepository.findOne({
      where: { email: forgotPasswordDto.email },
    })

    if (!user) {
      // 보안을 위해 사용자가 없어도 성공 메시지 반환
      return {
        message: '비밀번호 재설정 이메일을 발송했습니다.',
      }
    }

    // 비밀번호 재설정 토큰 생성
    const resetToken = uuidv4()
    const resetExpiresAt = new Date()
    resetExpiresAt.setHours(resetExpiresAt.getHours() + 1) // 1시간 후 만료

    // 사용자 업데이트 (트랜잭션 내부)
    await this.updatePasswordResetToken(user.id, resetToken, resetExpiresAt)

    // 비밀번호 재설정 이메일 발송 (트랜잭션 밖에서 처리)
    if (user.email) {
      await this.authEmailService.sendPasswordReset(user.email, resetToken, user.name || undefined)
    }

    return {
      message: '비밀번호 재설정 이메일을 발송했습니다.',
    }
  }

  @Transactional()
  private async updatePasswordResetToken(userId: number, resetToken: string, resetExpiresAt: Date): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    })

    if (!user) {
      throw new CustomHttpException(ErrorCode.ENTITY_NOT_FOUND)
    }

    user.passwordResetToken = resetToken
    user.passwordResetExpiresAt = resetExpiresAt
    await this.userRepository.save(user)
  }

  // 비밀번호 재설정
  @Transactional()
  async resetPassword(resetPasswordDto: AuthResetPasswordReqDto) {
    const user = await this.userRepository.findOne({
      where: { passwordResetToken: resetPasswordDto.token },
    })

    if (!user) {
      throw new CustomHttpException(ErrorCode.INVALID_TOKEN)
    }

    if (!user.passwordResetExpiresAt || user.passwordResetExpiresAt < new Date()) {
      throw new CustomHttpException(ErrorCode.TOKEN_EXPIRED)
    }

    // 비밀번호 업데이트
    const hashedPassword = await bcrypt.hash(resetPasswordDto.newPassword, 10)
    user.password = hashedPassword
    user.passwordResetToken = null
    user.passwordResetExpiresAt = null
    await this.userRepository.save(user)

    return {
      message: '비밀번호가 재설정되었습니다.',
    }
  }

  // 이메일 인증
  @Transactional()
  async verifyEmail(verifyDto: AuthEmailVerifyReqDto) {
    const user = await this.userRepository.findOne({
      where: { emailVerificationToken: verifyDto.token },
    })

    if (!user) {
      throw new CustomHttpException(ErrorCode.INVALID_TOKEN)
    }

    if (!user.emailVerificationExpiresAt || user.emailVerificationExpiresAt < new Date()) {
      throw new CustomHttpException(ErrorCode.TOKEN_EXPIRED)
    }

    if (user.emailVerified) {
      throw new CustomHttpException(ErrorCode.VALIDATION, { message: '이미 인증된 이메일입니다.' })
    }

    // 이메일 인증 완료
    user.emailVerified = true
    user.emailVerificationToken = null
    user.emailVerificationExpiresAt = null
    await this.userRepository.save(user)

    return {
      message: '이메일 인증이 완료되었습니다.',
    }
  }

  // 이메일 인증 재발송
  async resendEmailVerification(resendDto: AuthResendEmailVerifyReqDto) {
    const user = await this.userRepository.findOne({
      where: { email: resendDto.email },
    })

    if (!user) {
      throw new CustomHttpException(ErrorCode.ENTITY_NOT_FOUND)
    }

    if (user.emailVerified) {
      throw new CustomHttpException(ErrorCode.VALIDATION, { message: '이미 인증된 이메일입니다.' })
    }

    // 새로운 인증 토큰 생성
    const verificationToken = uuidv4()
    const verificationExpiresAt = new Date()
    verificationExpiresAt.setHours(verificationExpiresAt.getHours() + 24) // 24시간 후 만료

    // 사용자 업데이트 (트랜잭션 내부)
    await this.updateEmailVerificationToken(user.id, verificationToken, verificationExpiresAt)

    // 이메일 인증 메일 재발송 (트랜잭션 밖에서 처리)
    if (user.email) {
      await this.authEmailService.sendEmailVerification(user.email, verificationToken, user.name || undefined)
    }

    return {
      message: '이메일 인증 메일을 재발송했습니다.',
    }
  }

  @Transactional()
  private async updateEmailVerificationToken(
    userId: number,
    verificationToken: string,
    verificationExpiresAt: Date,
  ): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    })

    if (!user) {
      throw new CustomHttpException(ErrorCode.ENTITY_NOT_FOUND)
    }

    user.emailVerificationToken = verificationToken
    user.emailVerificationExpiresAt = verificationExpiresAt
    await this.userRepository.save(user)
  }

  // 토큰 생성 (public으로 변경하여 Controller에서 사용)
  async generateTokens(user: User, providerType: string) {
    const payload: AuthPayload = {
      id: user.id,
      pid: user.pid,
      name: user.name || user.nickname,
      permissions: [], // 권한 시스템이 있다면 여기에 추가
    }

    const accessToken = await this.generateAccessToken(payload)
    const refreshToken = await this.generateRefreshToken(user.id, providerType)

    return {
      accessToken,
      refreshToken,
      name: payload.name,
      permissions: payload.permissions,
    }
  }

  // Refresh Token 처리
  async refresh(refreshDto: AuthRefreshReqDto) {
    const authToken = await this.authTokenRepository.findOne({
      where: { refreshToken: refreshDto.refreshToken },
    })

    if (!authToken) {
      throw new CustomHttpException(ErrorCode.INVALID_TOKEN)
    }

    if (authToken.expiredAt && authToken.expiredAt < new Date()) {
      throw new CustomHttpException(ErrorCode.TOKEN_EXPIRED)
    }

    const user = await this.userRepository.findOne({
      where: { id: authToken.userId },
    })

    if (!user) {
      throw new CustomHttpException(ErrorCode.ENTITY_NOT_FOUND)
    }

    return await this.generateTokens(user, authToken.providerType)
  }

  private generateAccessToken(payload: AuthPayload): Promise<string> {
    const jwtPayload: Record<string, unknown> = {
      id: payload.id,
      pid: payload.pid,
      name: payload.name,
      permissions: payload.permissions,
    }
    const options = {
      secret: this.authModuleOptions.sessionJwtSecretKey,
      expiresIn: this.authModuleOptions.sessionJwtExpiresIn,
    }
    return this.jwtService.signAsync(jwtPayload, options as any)
  }

  @Transactional()
  private async generateRefreshToken(userId: number, providerType: string): Promise<string> {
    const refreshToken = uuidv4()
    const expiredAt = new Date()
    expiredAt.setDate(expiredAt.getDate() + 30) // 30일 후 만료

    // 기존 리프레시 토큰 찾기
    let authToken = await this.authTokenRepository.findOne({
      where: {
        userId,
        providerType,
      },
    })

    if (!authToken) {
      // AuthToken 생성 (이메일 로그인의 경우)
      authToken = this.authTokenRepository.create({
        userId,
        providerType,
        providerUserId: userId.toString(),
        providerDataJson: {},
        refreshToken,
        expiredAt,
      })
    } else {
      // 기존 토큰 업데이트 (카카오 로그인/회원가입 시)
      authToken.refreshToken = refreshToken
      authToken.expiredAt = expiredAt
    }

    await this.authTokenRepository.save(authToken)

    return refreshToken
  }
}
