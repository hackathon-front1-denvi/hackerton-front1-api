import { BadRequestException, Body, Controller, Post, Res, UploadedFile, UseInterceptors } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { ApiBody, ApiConsumes, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { Response } from 'express'
import {
  MedicalDescriptionRequestDto,
  MedicalDescriptionResponseDto,
  MedicalGenerateImageRequestDto,
  MedicalGenerateImageResponseDto,
} from './dto/medical-description.dto'
import { MedicalService } from './medical.service'

@ApiTags('Medical')
@Controller('medical')
export class MedicalController {
  constructor(private readonly medicalService: MedicalService) {}

  @ApiOperation({ summary: '진료 설명 생성' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: MedicalDescriptionRequestDto })
  @ApiResponse({ status: 200, description: '진료 설명 결과', type: MedicalDescriptionResponseDto })
  @Post('description')
  @UseInterceptors(FileInterceptor('file'))
  async createDescription(@UploadedFile() file: Express.Multer.File, @Body() body: MedicalDescriptionRequestDto) {
    if (!file?.buffer) {
      throw new BadRequestException('파일이 필요합니다.')
    }

    const options = this.parseOptions(body.options)

    return this.medicalService.requestMedicalDescription({
      file: {
        buffer: file.buffer,
        originalname: file.originalname,
        mimetype: file.mimetype,
        filename: file.filename,
      },
      annotationText: body.annotationText,
      scenarioType: body.scenarioType,
      scenarioDetail: body.scenarioDetail,
      options: options.length ? options : undefined,
      fileFieldName: 'file',
    })
  }

  @ApiOperation({ summary: '이미지 생성' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: MedicalGenerateImageRequestDto })
  @ApiResponse({ status: 200, description: '이미지 생성 결과', type: MedicalGenerateImageResponseDto })
  @Post('generate-image')
  @UseInterceptors(FileInterceptor('file'))
  async generateImage(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: MedicalGenerateImageRequestDto,
    @Res() res: Response,
  ) {
    if (!body?.scenarioType || !body?.scenarioDetail) {
      throw new BadRequestException('scenarioType, scenarioDetail이 필요합니다.')
    }

    const result = await this.medicalService.requestMedicalGenerateImage({
      scenarioType: body.scenarioType,
      scenarioDetail: body.scenarioDetail,
      file: file?.buffer
        ? {
            buffer: file.buffer,
            originalname: file.originalname,
            mimetype: file.mimetype,
            filename: file.filename,
          }
        : undefined,
      fileFieldName: 'file',
    })

    if (result?.imageBuffer) {
      res.setHeader('Content-Type', result.mimeType || 'image/jpeg')
      return res.send(result.imageBuffer)
    }

    if (result?.imageBase64) {
      const match = result.imageBase64.match(/^data:(.*?);base64,(.*)$/)
      const mimeType = match?.[1] || 'image/jpeg'
      const base64Data = match?.[2] || result.imageBase64
      const buffer = Buffer.from(base64Data, 'base64')
      res.setHeader('Content-Type', mimeType)
      return res.send(buffer)
    }

    return res.json(result)
  }

  private parseOptions(value?: string): string[] {
    if (!value) return []

    try {
      const parsed = JSON.parse(value)
      if (Array.isArray(parsed)) {
        return parsed.map(item => String(item).trim()).filter(Boolean)
      }
    } catch (error) {
      return value
        .split(',')
        .map(item => item.trim())
        .filter(Boolean)
    }

    return []
  }
}
