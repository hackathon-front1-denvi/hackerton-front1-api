import { MASTER_CODES } from '@/common/entity/code-master.entity'
import { ApiProperty } from '@nestjs/swagger'
import { IsBoolean, IsEnum, IsNotEmpty, IsString } from 'class-validator'

export class UpdatePgReqDto {
  @ApiProperty({ description: '마스터 코드', enum: MASTER_CODES })
  @IsNotEmpty()
  @IsString()
  @IsEnum(MASTER_CODES)
  masterCode: MASTER_CODES

  @ApiProperty({ description: '상세 코드', example: 'pg_code_001' })
  @IsNotEmpty()
  @IsString()
  detailCode: string

  @ApiProperty({ description: '활성화 여부', example: true })
  @IsNotEmpty()
  @IsBoolean()
  isActive: boolean
}
