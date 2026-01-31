import { ConfigService } from '@/common/config'
import { BullModule } from '@nestjs/bullmq'
import { Module } from '@nestjs/common'
import { ScheduleModule as NestScheduleModule } from '@nestjs/schedule'

@Module({
  imports: [
    NestScheduleModule.forRoot(),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        return {
          connection: {
            host: await configService.get('bullRedisHost'),
            port: await configService.get('bullRedisPort'),
            // tls: {},
          },
        }
      },
    }),
  ],
  controllers: [],
  providers: [],
  exports: [],
})
export class QueueModule {}
