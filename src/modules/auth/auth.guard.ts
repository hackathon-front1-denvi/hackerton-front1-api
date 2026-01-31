import { CustomHttpException } from '@/common/response/custom-http-exception'
import { ErrorCode } from '@/common/response/error-definitions'
import { AuthService } from '@/modules/auth/auth.service'
import { CanActivate, createParamDecorator, ExecutionContext, Injectable } from '@nestjs/common'
import { Request, Response } from 'express'
import { AuthPayload } from './auth.interface'

export const CurrentUser = createParamDecorator<AuthPayload>((data: unknown, ctx: ExecutionContext) => {
  const res = ctx.switchToHttp().getResponse<Response>()
  if (res.locals.user == null) {
    throw new Error('AuthGuard 미적용')
  }
  return res.locals.user
})

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    switch (context.getType()) {
      case 'http':
        return this.validateHttpRequest(context)
      default:
        return false
    }
  }

  private async validateHttpRequest(context: ExecutionContext) {
    const host = context.switchToHttp()
    const req = host.getRequest<Request>()
    const res = host.getResponse<Response>()

    const accessToken = this.extractTokenFromHeader(req.headers.authorization ?? '')

    if (accessToken === null) {
      throw new CustomHttpException(ErrorCode.SESSION_EXPIRED)
    }
    try {
      res.locals.user = await this.authService.validateAccessToken(accessToken)
    } catch (err) {
      throw new CustomHttpException(ErrorCode.TOKEN_EXPIRED)
    }

    const permission = Reflect.getMetadata('permission', context.getHandler())
    if (permission != null && !res.locals.user.permissions.includes(permission)) {
      throw new CustomHttpException(ErrorCode.FORBIDDEN)
    }

    return true
  }

  private extractTokenFromHeader(header: string): string | null {
    const [type, token] = header.split(' ')
    return type === 'Bearer' ? token : null
  }
}
