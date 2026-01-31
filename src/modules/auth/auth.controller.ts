import { ConfigService } from '@/common/config'
import { LoggerService } from '@/common/logger'
import { Body, Controller, Post, Request, UseGuards } from '@nestjs/common'
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { AuthService } from './auth.service'
import { AuthEmailVerifyReqDto, AuthResendEmailVerifyReqDto } from './dto/auth.email-verify.dto'
import { AuthRefreshReqDto } from './dto/auth.login.dto'
import { AuthForgotPasswordReqDto, AuthResetPasswordReqDto } from './dto/auth.password.dto'
import { AuthEmailLoginReqDto, AuthEmailRegisterReqDto } from './dto/auth.register.dto'
import { LocalAuthGuard } from './guards/local-auth.guard'

@Controller('/auth')
@ApiTags('Auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
    private readonly loggerService: LoggerService,
  ) {}

  @Post('/register/email')
  @ApiOperation({
    summary: '이메일 회원가입',
    description: '이메일과 비밀번호로 회원가입합니다.',
  })
  @ApiResponse({ status: 201, description: '회원가입 성공' })
  @ApiResponse({ status: 400, description: '잘못된 요청' })
  async emailRegister(@Body() registerDto: AuthEmailRegisterReqDto) {
    return await this.authService.emailRegister(registerDto)
  }

  @Post('/login/email')
  @ApiOperation({
    summary: '이메일 로그인',
    description: '이메일과 비밀번호로 로그인합니다.',
  })
  @ApiBody({ type: AuthEmailLoginReqDto })
  @ApiResponse({
    status: 200,
    description: '로그인 성공',
    schema: {
      type: 'object',
      properties: {
        accessToken: { type: 'string', example: 'jwt_access_token' },
        refreshToken: { type: 'string', example: 'jwt_refresh_token' },
        name: { type: 'string', example: '홍길동' },
        permissions: {
          type: 'array',
          items: { type: 'string' },
          example: ['USER_READ'],
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: '인증 실패' })
  @UseGuards(LocalAuthGuard)
  async emailLogin(@Request() req) {
    const result = await this.authService.generateTokens(req.user, 'email')
    return {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      name: result.name,
      permissions: result.permissions,
    }
  }

  @Post('/forgot-password')
  @ApiOperation({
    summary: '비밀번호 찾기',
    description: '이메일로 비밀번호 재설정 링크를 전송합니다.',
  })
  @ApiResponse({ status: 200, description: '비밀번호 재설정 링크 전송 성공' })
  @ApiResponse({ status: 404, description: '사용자를 찾을 수 없음' })
  async forgotPassword(@Body() forgotPasswordDto: AuthForgotPasswordReqDto) {
    return await this.authService.forgotPassword(forgotPasswordDto)
  }

  @Post('/reset-password')
  @ApiOperation({
    summary: '비밀번호 재설정',
    description: '토큰을 사용하여 비밀번호를 재설정합니다.',
  })
  @ApiResponse({ status: 200, description: '비밀번호 재설정 성공' })
  @ApiResponse({ status: 400, description: '잘못된 토큰 또는 요청' })
  async resetPassword(@Body() resetPasswordDto: AuthResetPasswordReqDto) {
    return await this.authService.resetPassword(resetPasswordDto)
  }

  @Post('/verify-email')
  @ApiOperation({
    summary: '이메일 인증',
    description: '이메일 인증 토큰으로 계정을 인증합니다.',
  })
  @ApiResponse({ status: 200, description: '이메일 인증 성공' })
  @ApiResponse({ status: 400, description: '잘못된 토큰' })
  async verifyEmail(@Body() verifyDto: AuthEmailVerifyReqDto) {
    return await this.authService.verifyEmail(verifyDto)
  }

  @Post('/resend-email-verification')
  @ApiOperation({
    summary: '이메일 인증 재발송',
    description: '이메일 인증 링크를 다시 전송합니다.',
  })
  @ApiResponse({ status: 200, description: '인증 링크 재전송 성공' })
  @ApiResponse({ status: 404, description: '사용자를 찾을 수 없음' })
  async resendEmailVerification(@Body() resendDto: AuthResendEmailVerifyReqDto) {
    return await this.authService.resendEmailVerification(resendDto)
  }

  @Post('/refresh')
  @ApiOperation({
    summary: '토큰 갱신',
    description: '리프레시 토큰으로 액세스 토큰을 갱신합니다.',
  })
  @ApiResponse({
    status: 200,
    description: '토큰 갱신 성공',
    schema: {
      type: 'object',
      properties: {
        accessToken: { type: 'string', example: 'jwt_access_token' },
        refreshToken: { type: 'string', example: 'jwt_refresh_token' },
        name: { type: 'string', example: '홍길동' },
        permissions: {
          type: 'array',
          items: { type: 'string' },
          example: ['USER_READ'],
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: '토큰 만료 또는 잘못된 토큰' })
  async refresh(@Body() refreshDto: AuthRefreshReqDto) {
    const result = await this.authService.refresh(refreshDto)
    return {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      name: result.name,
      permissions: result.permissions,
    }
  }
}
