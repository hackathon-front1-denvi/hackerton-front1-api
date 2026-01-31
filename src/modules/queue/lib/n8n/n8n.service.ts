import { ConfigService } from '@/common/config'
import { Injectable, OnModuleInit } from '@nestjs/common'
import axios, { AxiosError } from 'axios'

export enum N8NWebhookType {}

@Injectable()
export class N8nService implements OnModuleInit {
  private baseUrl: string
  private webhookPath: string
  private timeout: number

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    this.baseUrl = (await this.configService.get('n8n.webhookUrl')) as string
    this.webhookPath = ((await this.configService.get('n8n.webhookPath')) as string) || 'webhook'
    this.timeout = ((await this.configService.get('n8n.timeout')) as number) || 5 * 60 * 1000
  }

  private getWebhookUrl(type: N8NWebhookType): string {
    const urls = {}
    return urls[type]
  }

  async callWebhook(type: N8NWebhookType, payload: unknown): Promise<{ output?: unknown }> {
    const url = this.getWebhookUrl(type)
    try {
      const response = await axios.post<{ output?: unknown }>(url, payload, {
        headers: { 'Content-Type': 'application/json' },
        timeout: this.timeout,
      })
      return response.data
    } catch (error) {
      const axiosError = error as AxiosError
      const errorMessage = axiosError.response
        ? `N8N webhook 호출 실패: ${axiosError.response.status} - ${JSON.stringify(axiosError.response.data)}`
        : axiosError.message || 'N8N webhook 호출 중 에러 발생'
      throw new Error(errorMessage)
    }
  }
}
