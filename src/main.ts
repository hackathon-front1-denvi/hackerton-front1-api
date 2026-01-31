import 'source-map-support/register'

// 로컬 환경에서만 dotenv 로드 (ConfigService에서도 처리하지만 안전장치)
if (process.env.NODE_ENV === 'local') {
  require('dotenv').config()
}

import '@/common/dd-trace/init'

import { APP } from '@/app.config'
import { ConfigService } from '@/common/config'
import { NODE_ENV } from '@/common/env'
import { LoggerService } from '@/common/logger'
import { AllExceptionsFilter } from '@/common/response/all-exceptions.filter'
import { createBullBoard } from '@bull-board/api'
import { ExpressAdapter } from '@bull-board/express'
import { ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { initializeTransactionalContext } from 'typeorm-transactional'
import { AppModule } from './app.module'

async function bootstrap() {
  initializeTransactionalContext()

  const app = await NestFactory.create(AppModule, {
    logger: APP.ENV.nodeEnv === NODE_ENV.local ? undefined : false,
    abortOnError: false,
  })

  const loggerService = app.get(LoggerService)
  const configService = app.get(ConfigService)

  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }))
  app.useGlobalFilters(new AllExceptionsFilter())

  app.enableCors({
    origin: APP.ENV.nodeEnv === NODE_ENV.local ? '*' : (await configService.get('cors')).split(','),
    credentials: true,
  })

  // Bull Board 설정
  const serverAdapter = new ExpressAdapter()
  serverAdapter.setBasePath('/admin/queues')

  createBullBoard({
    queues: [],
    serverAdapter,
  })

  app.use('/admin/queues', serverAdapter.getRouter())

  // Swagger 설정
  if (APP.ENV.nodeEnv === NODE_ENV.local || APP.ENV.nodeEnv === NODE_ENV.dev) {
    const config = new DocumentBuilder()
      .setTitle('YOURSAJU API')
      .setDescription('YOURSAJU API 문서')
      .setVersion('1.0')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'JWT',
          description: 'Enter JWT token',
          in: 'header',
        },
        'JWT-auth',
      )
      .build()

    const document = SwaggerModule.createDocument(app, config)
    SwaggerModule.setup('api-docs', app, document, {
      swaggerOptions: {
        persistAuthorization: true,
      },
    })
  }

  await app.listen(APP.PORT)

  return loggerService
}
bootstrap()
  .then((loggerService: LoggerService) => {
    loggerService.info('started', { APP })
  })
  .catch(console.error)
