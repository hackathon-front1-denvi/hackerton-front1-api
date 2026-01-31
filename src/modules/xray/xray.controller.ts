import { Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { ApiBody, ApiConsumes, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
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
        file: {
          type: 'string',
          format: 'binary',
        },
      },
      required: ['file'],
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
  async infer(@UploadedFile() file: Express.Multer.File) {
    return this.xrayInferenceService.infer(file?.buffer)
  }
}
