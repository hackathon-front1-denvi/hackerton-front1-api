import { Body, Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { ApiBody, ApiConsumes, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { XrayInferenceService } from './xray-inference.service'
import { XrayInferDto } from './dto/xray-infer.dto'

@ApiTags('Xray')
@Controller()
export class XrayController {
  constructor(private readonly xrayInferenceService: XrayInferenceService) {}

  @ApiOperation({ summary: '치아 엑스레이 추론' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: XrayInferDto })
  @ApiResponse({
    status: 200,
    description: '추론 결과',
    schema: {
      type: 'object',
      properties: {
        image: {
          type: 'object',
          properties: {
            width: { type: 'number', example: 1024 },
            height: { type: 'number', example: 1024 },
          },
        },
        predictions: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              class: { type: 'string', example: 'impacted_tooth' },
              confidence: { type: 'number', example: 0.91 },
              points: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    x: { type: 'number', example: 412 },
                    y: { type: 'number', example: 355 },
                  },
                },
              },
            },
          },
        },
      },
    },
  })
  @Post('xray/infer')
  @UseInterceptors(FileInterceptor('file'))
  async infer(@UploadedFile() file: Express.Multer.File, @Body() body: XrayInferDto) {
    const options = {
      confidence: this.toNumber(body.confidence),
      threshold: this.toNumber(body.threshold),
      overlap: this.toNumber(body.overlap),
      iou_threshold: this.toNumber(body.iou_threshold),
      classes: body.classes,
      max_detections: this.toNumber(body.max_detections),
      image: body.image,
      format: body.format,
      include_labels: this.toBoolean(body.include_labels),
    }
    return this.xrayInferenceService.infer(file?.buffer, options)
  }

  private toNumber(value: number | string | undefined) {
    if (value === undefined || value === null || value === '') return undefined
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : undefined
  }

  private toBoolean(value: boolean | string | undefined) {
    if (value === undefined || value === null || value === '') return undefined
    if (typeof value === 'boolean') return value
    const normalized = value.toLowerCase()
    if (normalized === 'true') return true
    if (normalized === 'false') return false
    return undefined
  }
}
