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
    description: '시나리오 타입 (예: 사랑니, 임플란트, 잇몸치료, 충치치료)',
    example: '사랑니',
  })
  @IsOptional()
  @IsString()
  scenarioType?: string

  @ApiPropertyOptional({
    description: '시나리오 세부정보 (예: 인접치 충치)',
    example: '인접치 충치',
  })
  @IsOptional()
  @IsString()
  scenarioDetail?: string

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

export class MedicalGenerateImageRequestDto {
  @ApiPropertyOptional({ type: 'string', format: 'binary', description: '이미지 파일' })
  @IsOptional()
  file?: any
  @ApiPropertyOptional({
    description: '시나리오 타입 (예: 사랑니, 임플란트, 잇몸치료, 충치치료)',
    example: '사랑니',
  })
  @IsOptional()
  @IsString()
  scenarioType?: string

  @ApiPropertyOptional({
    description: '시나리오 세부정보 (예: 인접치 충치)',
    example: '인접치 충치',
  })
  @IsOptional()
  @IsString()
  scenarioDetail?: string
}

export class MedicalGenerateImageResponseDto {
  @ApiPropertyOptional({
    description: '생성 이미지 URL',
    example: 'https://cdn.example.com/images/generated-1.png',
  })
  @IsOptional()
  @IsString()
  imageUrl?: string

  @ApiPropertyOptional({
    description: '생성 이미지 URL 목록',
    example: ['https://cdn.example.com/images/generated-1.png'],
  })
  @IsOptional()
  images?: string[]

  @ApiPropertyOptional({
    description: '사용된 프롬프트(선택)',
    example: 'Dental panoramic X-ray style...',
  })
  @IsOptional()
  @IsString()
  prompt?: string

  @ApiPropertyOptional({
    description: '생성 이미지(단일 URL 또는 식별자)',
    example: 'https://cdn.example.com/images/generated-1.png',
  })
  @IsOptional()
  @IsString()
  image?: string

  @ApiPropertyOptional({
    description: '이미지 Base64(선택)',
    example: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...',
  })
  @IsOptional()
  @IsString()
  imageBase64?: string

  @ApiPropertyOptional({
    description: 'n8n 원본 응답(선택)',
    type: 'object',
    additionalProperties: true,
    example: { imageUrl: 'https://cdn.example.com/images/generated-1.png' },
  })
  @IsOptional()
  result?: Record<string, unknown>
}
