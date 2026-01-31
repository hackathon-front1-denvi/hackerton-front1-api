import { ConfigService } from '@/common/config'
import { Injectable, OnModuleInit } from '@nestjs/common'
import axios, { AxiosError } from 'axios'

export enum N8NWebhookType {
  MedicalDescription = 'denvi/medical-description',
  MedicalGenerateImage = 'denvi/generate-image',
}

export type MedicalDescriptionMultipartPayload = {
  file: {
    buffer: Buffer
    originalname?: string
    filename?: string
    mimetype?: string
  }
  annotationText?: string
  scenarioType?: string
  scenarioDetail?: string
  options?: string[] | string
  fileFieldName?: string
  metadata?: Record<string, string | number | boolean>
}

export type MedicalDescriptionResult = {
  title?: string
  desc?: string
  caseStudy?: string
}

export type MedicalGenerateImagePayload = {
  scenarioType: string
  scenarioDetail: string
  file?: {
    buffer: Buffer
    originalname?: string
    filename?: string
    mimetype?: string
  }
  fileFieldName?: string
  metadata?: Record<string, string | number | boolean>
}

export type MedicalGenerateImageResult = {
  imageUrl?: string
  images?: string[]
  prompt?: string
  image?: string
  imageBase64?: string
  imageBuffer?: Buffer
  mimeType?: string
  result?: Record<string, unknown>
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

  async requestMedicalGenerateImage(payload: MedicalGenerateImagePayload): Promise<MedicalGenerateImageResult> {
    const url = this.getWebhookUrl(N8NWebhookType.MedicalGenerateImage)

    const normalizeArrayBuffer = (
      data: ArrayBufferLike,
      contentType?: string,
    ): MedicalGenerateImageResult | undefined => {
      if (!data) return undefined
      const mimeType = contentType || 'application/octet-stream'
      return { imageBuffer: Buffer.from(data as ArrayBuffer), mimeType }
    }

    const normalizeInlineData = (data: unknown): MedicalGenerateImageResult | undefined => {
      if (!data || typeof data !== 'object') return undefined
      const inlineData = (data as { inlineData?: { mimeType?: string; data?: string } }).inlineData
      if (!inlineData?.data) return undefined
      const mime = inlineData.mimeType || 'image/jpeg'
      return {
        imageBase64: `data:${mime};base64,${inlineData.data}`,
        result: data as Record<string, unknown>,
      }
    }

    const normalizeGeminiResponse = (data: unknown): MedicalGenerateImageResult | undefined => {
      if (!data || typeof data !== 'object') return undefined
      const candidates = (data as { candidates?: unknown[] }).candidates
      if (!Array.isArray(candidates) || candidates.length === 0) return undefined
      const parts = (candidates[0] as { content?: { parts?: unknown[] } }).content?.parts
      if (!Array.isArray(parts) || parts.length === 0) return undefined
      const inlineData = (parts[0] as { inlineData?: { mimeType?: string; data?: string } }).inlineData
      if (!inlineData?.data) return undefined
      const mime = inlineData.mimeType || 'image/jpeg'
      return {
        imageBase64: `data:${mime};base64,${inlineData.data}`,
        result: data as Record<string, unknown>,
      }
    }

    let result: unknown
    let contentType: string | undefined

    try {
      if (payload.file?.buffer) {
        const form = new FormData()
        const fileFieldName = payload.fileFieldName || 'file'
        const fileName = payload.file.filename || payload.file.originalname || 'image'
        const mimeType = payload.file.mimetype || 'application/octet-stream'
        const blob = new Blob([payload.file.buffer], { type: mimeType })

        form.append(fileFieldName, blob, fileName)
        form.append('scenarioType', payload.scenarioType)
        form.append('scenarioDetail', payload.scenarioDetail)

        if (payload.metadata) {
          for (const [key, value] of Object.entries(payload.metadata)) {
            form.append(key, String(value))
          }
        }

        const formHeaders =
          typeof (form as unknown as { getHeaders?: () => Record<string, string> }).getHeaders === 'function'
            ? (form as unknown as { getHeaders: () => Record<string, string> }).getHeaders()
            : {}

        const response = await axios.post(url, form, {
          headers: {
            ...formHeaders,
            Accept: 'image/*,application/json',
          },
          timeout: this.timeout,
          maxBodyLength: Infinity,
          responseType: 'arraybuffer',
        })
        contentType = String(response.headers?.['content-type'] || '')
        result = response.data
      } else {
        const response = await axios.post(url, payload, {
          headers: { 'Content-Type': 'application/json', Accept: 'image/*,application/json' },
          timeout: this.timeout,
          responseType: 'arraybuffer',
        })
        contentType = String(response.headers?.['content-type'] || '')
        result = response.data
      }
    } catch (error) {
      const axiosError = error as AxiosError
      const errorMessage = axiosError.response
        ? `N8N webhook 호출 실패: ${axiosError.response.status} - ${JSON.stringify(axiosError.response.data)}`
        : axiosError.message || 'N8N webhook 호출 중 에러 발생'
      throw new Error(errorMessage)
    }

    if (result instanceof ArrayBuffer || ArrayBuffer.isView(result)) {
      const buffer = result instanceof ArrayBuffer ? result : result.buffer
      if (contentType && contentType.includes('application/json')) {
        const text = Buffer.from(buffer).toString('utf8')
        try {
          result = JSON.parse(text)
        } catch {
          return normalizeArrayBuffer(buffer, contentType) || { result: { value: text } }
        }
      } else {
        return normalizeArrayBuffer(buffer, contentType) || { result: { value: result } }
      }
    }

    const output = (result as { output?: unknown })?.output

    if (Array.isArray(output) && output.length > 0) {
      const mapped = normalizeInlineData(output[0])
      return mapped || { result: { output } }
    }

    if (output && typeof output === 'object') {
      const geminiMapped = normalizeGeminiResponse(output)
      return geminiMapped || (output as MedicalGenerateImageResult)
    }

    if (Array.isArray(result) && result.length > 0) {
      const mapped = normalizeInlineData(result[0])
      return mapped || { result: { output: result } }
    }

    if (result && typeof result === 'object') {
      const geminiMapped = normalizeGeminiResponse(result)
      return geminiMapped || (result as MedicalGenerateImageResult)
    }

    return { result: { value: result } }
  }
}
