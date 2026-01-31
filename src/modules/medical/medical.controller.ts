import { BadRequestException, Body, Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { ApiBody, ApiConsumes, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { MedicalDescriptionRequestDto, MedicalDescriptionResponseDto } from './dto/medical-description.dto'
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
      options: options.length ? options : undefined,
      fileFieldName: 'file',
    })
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
