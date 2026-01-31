import { UserRepository } from '@/common/repository/user.repo'
import { CustomHttpException } from '@/common/response/custom-http-exception'
import { ErrorCode } from '@/common/response/error-definitions'
import { Injectable } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import * as bcrypt from 'bcrypt'
import { Strategy } from 'passport-local'

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly userRepository: UserRepository) {
    super({
      usernameField: 'email',
      passwordField: 'password',
    })
  }

  async validate(email: string, password: string): Promise<any> {
    const user = await this.userRepository.findOne({
      where: { email },
    })

    if (!user || !user.password) {
      throw new CustomHttpException(ErrorCode.AUTH_INVALID_CREDENTIALS)
    }

    // 비밀번호 확인
    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
      throw new CustomHttpException(ErrorCode.AUTH_INVALID_CREDENTIALS)
    }

    // 이메일 인증 확인
    if (!user.emailVerified) {
      throw new CustomHttpException(ErrorCode.AUTH_EMAIL_NOT_VERIFIED)
    }

    return user
  }
}
