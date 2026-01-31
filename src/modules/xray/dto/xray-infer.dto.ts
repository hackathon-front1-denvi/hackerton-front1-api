import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsBooleanString, IsNumberString, IsOptional, IsString } from 'class-validator'

export class XrayInferDto {
  @ApiPropertyOptional({ type: 'string', format: 'binary', description: '엑스레이 이미지 파일' })
  @IsOptional()
  file?: any

  @ApiPropertyOptional({ description: '최소 confidence (0-1)', example: 0.25 })
  @IsOptional()
  @IsNumberString()
  confidence?: number | string

  @ApiPropertyOptional({ description: '최소 confidence (0-1)', example: 0.25 })
  @IsOptional()
  @IsNumberString()
  threshold?: number | string

  @ApiPropertyOptional({ description: 'NMS IoU 중복 임계값 (0-1)', example: 0.5 })
  @IsOptional()
  @IsNumberString()
  overlap?: number | string

  @ApiPropertyOptional({ description: 'NMS IoU 중복 임계값 (0-1)', example: 0.5 })
  @IsOptional()
  @IsNumberString()
  iou_threshold?: number | string

  @ApiPropertyOptional({ description: '클래스 필터 (콤마 구분 문자열)', example: 'carie,coroa' })
  @IsOptional()
  @IsString()
  classes?: string

  @ApiPropertyOptional({ description: '최대 detection 수', example: 100 })
  @IsOptional()
  @IsNumberString()
  max_detections?: number | string

  @ApiPropertyOptional({ description: '이미지 URL (POST 대신 사용)' })
  @IsOptional()
  @IsString()
  image?: string

  @ApiPropertyOptional({ description: '출력 형식', example: 'json' })
  @IsOptional()
  @IsString()
  format?: string

  @ApiPropertyOptional({ description: '라벨 포함 여부', example: true })
  @IsOptional()
  @IsBooleanString()
  include_labels?: boolean | string
}
