import { APP } from '@/app.config'
import { ConfigModule } from '@/common/config/config.module'
import { EntityModule } from '@/common/entity/entity.module'
import { NODE_ENV } from '@/common/env'
import { LoggerModule } from '@/common/logger'
import { UserModule } from '@/modules/user/user.module'
import { Module } from '@nestjs/common'
import { APP_INTERCEPTOR } from '@nestjs/core'
import { ScheduleModule } from '@nestjs/schedule'
import { AopModule } from '@toss/nestjs-aop'
import { AppController } from './app.controller'
import { ResponseInterceptor } from './common/response'
import { AuthModule } from './modules/auth/auth.module'
import { CodeModule } from './modules/code/code.module'
import { MedicalModule } from './modules/medical/medical.module'
import { PublicModule } from './modules/public/public.module'
import { QueueModule } from './modules/queue/queue.module'
import { XrayModule } from './modules/xray/xray.module'

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule.registerAsync({
      useFactory: async () => {
        return {
          useLocalEnv: true,
          envPath: '.env.local',
        }
      },
    }),
    LoggerModule.registerAsync({
      useFactory: () => {
        return {
          expressLogParserOptions: {
            filterParameters: ['password'],
            maxResponseBodyLength: 5000,
            filteredValue: '[FILTERED]',
          },
          winstonLoggerOptions: {
            isDebugMode: APP.ENV.nodeEnv === NODE_ENV.local || APP.ENV.nodeEnv === NODE_ENV.test,
            level: APP.ENV.nodeEnv === NODE_ENV.local ? 'debug' : 'info',
            assignedFormat: {
              env: APP.ENV.nodeEnv,
              buildVersion: APP.BUILD_VERSION,
            },
          },
        }
      },
    }),
    EntityModule,
    AopModule,
    AuthModule,
    UserModule,
    PublicModule,
    QueueModule,
    CodeModule,
    MedicalModule,
    XrayModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseInterceptor,
    },
  ],
})
export class AppModule {}
