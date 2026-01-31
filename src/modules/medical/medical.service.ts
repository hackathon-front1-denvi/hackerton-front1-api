import {
  MedicalDescriptionMultipartPayload,
  MedicalDescriptionResult,
  MedicalGenerateImagePayload,
  MedicalGenerateImageResult,
  N8nService,
} from '@/modules/queue/lib/n8n/n8n.service'
import { Injectable } from '@nestjs/common'

@Injectable()
export class MedicalService {
  constructor(private readonly n8nService: N8nService) {}

  async requestMedicalDescription(payload: MedicalDescriptionMultipartPayload): Promise<MedicalDescriptionResult> {
    const metadata = {
      ...payload.metadata,
      ...(payload.scenarioType ? { scenarioType: payload.scenarioType } : {}),
      ...(payload.scenarioDetail ? { scenarioDetail: payload.scenarioDetail } : {}),
    }

    return this.n8nService.requestMedicalDescription({
      ...payload,
      metadata: Object.keys(metadata).length ? metadata : payload.metadata,
    })
  }

  async requestMedicalGenerateImage(payload: MedicalGenerateImagePayload): Promise<MedicalGenerateImageResult> {
    return this.n8nService.requestMedicalGenerateImage(payload)
  }
}
