import { N8nModule } from '@/modules/queue/lib/n8n/n8n.module'
import { Module } from '@nestjs/common'
import { MedicalController } from './medical.controller'
import { MedicalService } from './medical.service'

@Module({
  imports: [N8nModule],
  controllers: [MedicalController],
  providers: [MedicalService],
})
export class MedicalModule {}
