import { Body, Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { ApiBody, ApiConsumes, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { XrayInferDto } from './dto/xray-infer.dto'
import { XrayInferenceService } from './xray-inference.service'

@ApiTags('Xray')
@Controller()
export class XrayController {
  constructor(private readonly xrayInferenceService: XrayInferenceService) {}

  @ApiOperation({ summary: '치아 엑스레이 추론' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary', description: '엑스레이 이미지 파일' },
        confidence: { type: 'number', description: '최소 confidence (0-1)', example: 0.25 },
        threshold: { type: 'number', description: '최소 confidence (0-1)', example: 0.25 },
        overlap: { type: 'number', description: 'NMS IoU 중복 임계값 (0-1)', example: 0.5 },
        iou_threshold: { type: 'number', description: 'NMS IoU 중복 임계값 (0-1)', example: 0.5 },
        classes: { type: 'string', description: '클래스 필터 (콤마 구분 문자열)', example: 'carie,coroa' },
        max_detections: { type: 'number', description: '최대 detection 수', example: 100 },
        image: { type: 'string', description: '이미지 URL (POST 대신 사용)' },
        format: { type: 'string', description: '출력 형식', example: 'json' },
        include_labels: { type: 'boolean', description: '라벨 포함 여부', example: true },
      },
    },
    examples: {
      default: {
        value: {
          confidence: 0.25,
          overlap: 0.5,
          classes: 'carie,coroa',
          max_detections: 100,
          format: 'json',
          include_labels: true,
        },
      },
    },
  })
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
