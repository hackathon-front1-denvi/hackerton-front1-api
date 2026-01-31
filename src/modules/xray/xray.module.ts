import { Module } from '@nestjs/common'
import { XrayInferenceService } from './xray-inference.service'
import { XrayController } from './xray.controller'

@Module({
  controllers: [XrayController],
  providers: [XrayInferenceService],
})
export class XrayModule {}
