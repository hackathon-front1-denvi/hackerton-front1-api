import { APP } from '@/app.config'
import { Injectable } from '@nestjs/common'
import axios from 'axios'

@Injectable()
export class XrayInferenceService {
  async infer(
    imageBuffer: Buffer,
    options?: {
      confidence?: number
      threshold?: number
      overlap?: number
      iou_threshold?: number
      classes?: string
      max_detections?: number
      image?: string
      format?: string
      include_labels?: boolean
    },
  ) {
    if ((!imageBuffer || imageBuffer.length === 0) && !options?.image) {
      throw new Error('이미지 파일이 비어 있습니다.')
    }

    const apiKey = APP.ENV.roboflowApiKey
    if (!apiKey) {
      throw new Error('ROBOFLOW_API_KEY가 설정되어 있지 않습니다.')
    }

    const base64 = options?.image ? '' : imageBuffer.toString('base64')
    const query = new URLSearchParams({
      api_key: apiKey,
      confidence: String(options?.confidence ?? options?.threshold ?? 0.25),
      overlap: String(options?.overlap ?? options?.iou_threshold ?? 0.5),
      format: options?.format ?? 'json',
      include_labels: String(options?.include_labels ?? true),
    })

    if (options?.classes) query.set('classes', options.classes)
    if (typeof options?.max_detections === 'number') {
      query.set('max_detections', String(options.max_detections))
    }
    if (options?.image) query.set('image', options.image)

    const url = `https://serverless.roboflow.com/dental-jr0n2/1?${query.toString()}`

    try {
      const res = await axios.post(url, options?.image ? undefined : base64, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      })
      return res.data
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = typeof error.response?.data === 'string' ? error.response?.data : error.message
        throw new Error(message)
      }
      throw error
    }
  }
}
