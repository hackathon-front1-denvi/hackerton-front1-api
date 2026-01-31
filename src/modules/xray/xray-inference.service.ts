import { APP } from '@/app.config'
import { Injectable } from '@nestjs/common'
import axios from 'axios'

@Injectable()
export class XrayInferenceService {
  async infer(imageBuffer: Buffer) {
    if (!imageBuffer || imageBuffer.length === 0) {
      throw new Error('이미지 파일이 비어 있습니다.')
    }

    const apiKey = APP.ENV.roboflowApiKey
    if (!apiKey) {
      throw new Error('ROBOFLOW_API_KEY가 설정되어 있지 않습니다.')
    }

    const base64 = imageBuffer.toString('base64')
    const url = `https://outline.roboflow.com/teeth-p7xzq/2?api_key=${apiKey}`

    try {
      const res = await axios.post(url, base64, {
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
