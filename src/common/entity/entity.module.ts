import { ConfigService } from '@/common/config'
import { LoggerService } from '@/common/logger'
import { TypeormLogger } from '@/common/logger/typeorm-logger'
import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { DataSource } from 'typeorm'
import { addTransactionalDataSource, getDataSourceByName } from 'typeorm-transactional'
import { entities } from './entity.providers'

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService, LoggerService],
      useFactory: async (configService: ConfigService, loggerService: LoggerService) => {
        const dbConnectionInfo = {
          host: await configService.get('dbHost'),
          hostReader: await configService.get('dbHostReader'),
          database: await configService.get('dbDatabase'),
          username: await configService.get('dbUsername'),
          password: await configService.get('dbPassword'),
          connectionLimit: configService.get('dbConnectionLimit'),
          port: +(await configService.get('dbPort')),
        }
        return {
          type: 'mysql',
          synchronize: await configService.get('dbSynchronize'),
          timezone: '+09:00',
          entities,
          legacySpatialSupport: false,
          extra: {
            enableKeepAlive: true,
          },
          replication: {
            master: {
              host: dbConnectionInfo.host,
              port: dbConnectionInfo.port,
              database: dbConnectionInfo.database,
              username: dbConnectionInfo.username,
              password: dbConnectionInfo.password,
            },
            slaves: [
              {
                host: dbConnectionInfo.hostReader,
                port: dbConnectionInfo.port,
                database: dbConnectionInfo.database,
                username: dbConnectionInfo.username,
                password: dbConnectionInfo.password,
              },
            ],
          },
          logger: new TypeormLogger(loggerService),
        }
      },
      async dataSourceFactory(option): Promise<DataSource> {
        if (option == null) {
          throw new Error('Invalid typeorm options passed')
        }

        try {
          // 이미 등록된 DataSource가 있는지 확인
          const existingDataSource = getDataSourceByName('default')
          if (existingDataSource) {
            return existingDataSource
          }
        } catch {
          // DataSource가 없으면 새로 생성
        }

        try {
          return addTransactionalDataSource(new DataSource(option))
        } catch (error: any) {
          // DataSource가 이미 등록된 경우 기존 DataSource 반환
          if (error.message && error.message.includes('already added')) {
            const existingDataSource = getDataSourceByName('default')
            if (!existingDataSource) {
              throw new Error('DataSource was already added but could not be retrieved')
            }
            return existingDataSource
          }
          throw error
        }
      },
    }),
  ],
  providers: [],
  exports: [],
})
export class EntityModule {}
