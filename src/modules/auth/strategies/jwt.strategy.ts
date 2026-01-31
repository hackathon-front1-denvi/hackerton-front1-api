import { UserRepository } from '@/common/repository/user.repo'
import { CustomHttpException } from '@/common/response/custom-http-exception'
import { ErrorCode } from '@/common/response/error-definitions'
import { Inject, Injectable } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'
import { AUTH_MODULE_OPTIONS, AuthModuleOptions } from '../auth.interface'

export interface JwtPayload {
  id: number
  pid: string
  name: string
  permissions: string[]
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @Inject(AUTH_MODULE_OPTIONS)
    private readonly authModuleOptions: AuthModuleOptions,
    private readonly userRepository: UserRepository,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: authModuleOptions.sessionJwtSecretKey,
    })
  }

  async validate(payload: JwtPayload) {
    const user = await this.userRepository.findOne({
      where: { id: payload.id },
    })

    if (!user) {
      throw new CustomHttpException(ErrorCode.AUTH_USER_NOT_FOUND)
    }

    return {
      id: user.id,
      pid: user.pid,
      name: user.name || user.nickname,
      permissions: payload.permissions,
    }
  }
}
