import { ConfigService } from '@/common/config'
import { Injectable, OnModuleInit } from '@nestjs/common'
import axios, { AxiosError } from 'axios'

export enum N8NWebhookType {
  MedicalDescription = 'denvi/medical-description',
}

export type MedicalDescriptionMultipartPayload = {
  file: {
    buffer: Buffer
    originalname?: string
    filename?: string
    mimetype?: string
  }
  annotationText?: string
  options?: string[] | string
  fileFieldName?: string
  metadata?: Record<string, string | number | boolean>
}

export type MedicalDescriptionResult = {
  title?: string
  desc?: string
  caseStudy?: string
}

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
    if (!this.baseUrl) {
      throw new Error('N8N webhook baseUrl이 설정되지 않았습니다.')
    }

    const normalizedBaseUrl = this.baseUrl.replace(/\/$/, '')
    const normalizedWebhookPath = this.webhookPath.replace(/^\/|\/$/g, '')
    const normalizedType = String(type).replace(/^\/|\/$/g, '')

    return `${normalizedBaseUrl}/${normalizedWebhookPath}/${normalizedType}`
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

  async callWebhookMultipart(type: N8NWebhookType, form: FormData): Promise<{ output?: unknown }> {
    const url = this.getWebhookUrl(type)
    const formHeaders =
      typeof (form as unknown as { getHeaders?: () => Record<string, string> }).getHeaders === 'function'
        ? (form as unknown as { getHeaders: () => Record<string, string> }).getHeaders()
        : {}
    try {
      const response = await axios.post<{ output?: unknown }>(url, form, {
        headers: {
          ...formHeaders,
        },
        timeout: this.timeout,
        maxBodyLength: Infinity,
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

  async requestMedicalDescription(payload: MedicalDescriptionMultipartPayload): Promise<MedicalDescriptionResult> {
    const form = new FormData()
    const fileFieldName = payload.fileFieldName || 'file'
    const fileName = payload.file.filename || payload.file.originalname || 'image'
    const mimeType = payload.file.mimetype || 'application/octet-stream'
    const blob = new Blob([payload.file.buffer], { type: mimeType })

    form.append(fileFieldName, blob, fileName)

    if (payload.annotationText !== undefined) {
      form.append('annotationText', payload.annotationText)
    }

    if (payload.options !== undefined) {
      const optionsValue = Array.isArray(payload.options) ? JSON.stringify(payload.options) : String(payload.options)
      form.append('options', optionsValue)
    }

    if (payload.metadata) {
      for (const [key, value] of Object.entries(payload.metadata)) {
        form.append(key, String(value))
      }
    }

    const result = await this.callWebhookMultipart(N8NWebhookType.MedicalDescription, form)
    return (result?.output || {}) as MedicalDescriptionResult
  }
}
