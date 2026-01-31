import { Inject, Injectable } from '@nestjs/common'
import * as dotenv from 'dotenv'
import * as path from 'path'
import { ConfigModuleOptions } from './config.interface'
import { MODULE_OPTIONS_TOKEN } from './config.module-definition'

@Injectable()
export class ConfigService {
  private isLoaded = false
  private secrets: Record<string, any> = {}

  constructor(
    @Inject(MODULE_OPTIONS_TOKEN)
    private readonly configModuleOptions: ConfigModuleOptions,
  ) {
    const envPath = configModuleOptions.envPath || path.resolve(process.cwd(), '.env.local')
    dotenv.config({ path: envPath })
    this.loadFromEnv()
  }

  private loadFromEnv(): void {
    // .env.local 파일에서 직접 읽기
    this.secrets = {
      // Database
      dbHost: process.env.DB_HOST,
      dbHostReader: process.env.DB_HOST_READER || process.env.DB_HOST,
      dbDatabase: process.env.DB_DATABASE,
      dbUsername: process.env.DB_USERNAME,
      dbPassword: process.env.DB_PASSWORD,
      dbPort: process.env.DB_PORT || '3306',
      dbConnectionLimit: process.env.DB_CONNECTION_LIMIT || '10',
      dbSynchronize: process.env.DB_SYNCHRONIZE === 'true',

      // Redis
      bullRedisHost: process.env.BULL_REDIS_HOST,
      bullRedisPort: process.env.BULL_REDIS_PORT || '6379',

      // Auth
      sessionJwtExpiresIn: process.env.SESSION_JWT_EXPIRES_IN || '7d',
      sessionJwtSecretKey: process.env.SESSION_JWT_SECRET_KEY,
      googleClientId: process.env.GOOGLE_CLIENT_ID,

      // Kakao OAuth
      kakaoRestApiKey: process.env.KAKAO_REST_API_KEY,
      kakaoClientSecret: process.env.KAKAO_CLIENT_SECRET,
      kakaoCallbackUrl: process.env.KAKAO_CALLBACK_URL,

      // CORS
      cors: process.env.CORS || '*',

      // N8N
      n8n: {
        webhookUrl: process.env.N8N_WEBHOOK_URL,
        webhookPath: process.env.N8N_WEBHOOK_PATH || 'webhook',
        timeout: parseInt(process.env.N8N_TIMEOUT || '300000', 10),
      },

      // Resend
      resendApiKey: process.env.RESEND_API_KEY,
      resendFromEmail: process.env.RESEND_FROM_EMAIL,
      frontendUrl: process.env.FRONTEND_URL,

      // PortOne
      portone: {
        storeId: process.env.PORTONE_STORE_ID,
        channelKey: process.env.PORTONE_CHANNEL_KEY,
        apiSecret: process.env.PORTONE_API_SECRET,
        webhookSecret: process.env.PORTONE_WEBHOOK_SECRET,
      },
    }
    this.isLoaded = true
  }

  async get(key: string): Promise<any> {
    return this.getNestedValue(key)
  }

  // 동기적으로 값을 가져오는 메서드 (constructor 등에서 사용)
  getSync(key: string): any {
    return this.getNestedValue(key)
  }

  private getNestedValue(key: string): any {
    // 중첩된 키 지원 (예: 'n8n.webhookUrl')
    if (key.includes('.')) {
      const keys = key.split('.')
      let value = this.secrets
      for (const k of keys) {
        value = value?.[k]
        if (value === undefined) break
      }
      return value
    }
    return this.secrets[key]
  }
}
