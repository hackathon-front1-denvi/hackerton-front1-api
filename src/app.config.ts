import { ENV, EnvInterface } from '@/common/env'
import { readFileSync } from 'fs'

let buildVersion = 'unknown'

try {
  buildVersion = readFileSync('/.version', 'utf8').trim()
} catch (err) {}

export interface APPInterface {
  NAME: string
  SERVICE_NAME: string
  PORT: number
  AWS: {
    REGION: string
    DEV_ARN: string
    CREDENTIALS?: {
      accessKeyId: string
      secretAccessKey: string
      sessionToken: string
    }
  }
  LOCAL_ENDPOINT: string
  LOCAL_WEBAPP_ENDPOINT: string
  ENV: EnvInterface
  DEEPLINK_URL: string
  BUILD_VERSION: string
}

export const APP: APPInterface = {
  NAME: 'yoursaju-api',
  SERVICE_NAME: 'YOURSAJU Ctrl',
  PORT: 80,
  AWS: {
    REGION: 'ap-northeast-2',
    DEV_ARN: 'arn:aws:iam::xxxx:role/dev-yoursaju-role-ctrl-be',
  },
  LOCAL_ENDPOINT: 'http://localhost',
  LOCAL_WEBAPP_ENDPOINT: 'http://localhost:3000',
  ENV,
  DEEPLINK_URL: 'https://yoursaju.kr',
  BUILD_VERSION: buildVersion,
}
