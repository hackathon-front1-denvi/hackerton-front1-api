import { ConfigService } from '@/common/config'
import { CustomTypeOrmModule } from '@/common/entity/custom-repository'
import { AuthTokenRepository } from '@/common/repository/auth-token.repo'
import { UserRepository } from '@/common/repository/user.repo'
import { CodeModule } from '@/modules/code/code.module'
import { UserModule } from '@/modules/user/user.module'
import { Global, Module } from '@nestjs/common'
import { JwtModule } from '@nestjs/jwt'
import { PassportModule } from '@nestjs/passport'
import { AuthController } from './auth.controller'
import { AuthEmailService } from './auth.email.service'
import { AUTH_MODULE_OPTIONS, AuthModuleOptions } from './auth.interface'
import { AuthService } from './auth.service'
import { KakaoAuthController } from './kakao-auth.controller'
import { KakaoAuthService } from './kakao-auth.service'
import { JwtStrategy } from './strategies/jwt.strategy'
import { LocalStrategy } from './strategies/local.strategy'

@Global()
@Module({
  imports: [
    PassportModule,
    JwtModule.register({}),
    CustomTypeOrmModule.forCustomRepository([UserRepository, AuthTokenRepository]),
    UserModule,
    CodeModule,
  ],
  controllers: [AuthController, KakaoAuthController],
  providers: [
    {
      provide: AUTH_MODULE_OPTIONS,
      inject: [ConfigService],
      useFactory: async (configService: ConfigService): Promise<AuthModuleOptions> => {
        return {
          sessionJwtExpiresIn: await configService.get('sessionJwtExpiresIn'),
          sessionJwtSecretKey: await configService.get('sessionJwtSecretKey'),
          googleClientId: await configService.get('googleClientId'),
        }
      },
    },
    AuthService,
    AuthEmailService,
    KakaoAuthService,
    LocalStrategy,
    JwtStrategy,
  ],
  exports: [AuthService, KakaoAuthService],
})
export class AuthModule {}
