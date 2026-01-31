import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsOptional, IsString } from 'class-validator'

export class MedicalDescriptionRequestDto {
  @ApiPropertyOptional({ type: 'string', format: 'binary', description: '진료 이미지 파일' })
  @IsOptional()
  file?: any

  @ApiPropertyOptional({ description: 'annotation 텍스트', example: '좌측 하악 사랑니 매복 의심' })
  @IsOptional()
  @IsString()
  annotationText?: string

  @ApiPropertyOptional({
    description: '옵션(진료 항목) - JSON 배열 문자열 또는 콤마 구분 문자열',
    example: '["사랑니","잇몸치료"]',
  })
  @IsOptional()
  @IsString()
  options?: string
}

export class MedicalDescriptionResponseDto {
  @ApiPropertyOptional({ description: '제목', example: '사랑니 매복과 잇몸 상태 안내' })
  @IsOptional()
  @IsString()
  title?: string

  @ApiPropertyOptional({ description: '설명', example: '현재 사랑니가 매복되어...' })
  @IsOptional()
  @IsString()
  desc?: string

  @ApiPropertyOptional({ description: '실제사례(마크다운)', example: '### 사례\n...\n![](image-url)' })
  @IsOptional()
  @IsString()
  caseStudy?: string
}
