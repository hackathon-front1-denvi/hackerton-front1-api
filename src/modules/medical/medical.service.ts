import {
  MedicalDescriptionMultipartPayload,
  MedicalDescriptionResult,
  N8nService,
} from '@/modules/queue/lib/n8n/n8n.service'
import { Injectable } from '@nestjs/common'

@Injectable()
export class MedicalService {
  constructor(private readonly n8nService: N8nService) {}

  async requestMedicalDescription(payload: MedicalDescriptionMultipartPayload): Promise<MedicalDescriptionResult> {
    return this.n8nService.requestMedicalDescription(payload)
  }
}
