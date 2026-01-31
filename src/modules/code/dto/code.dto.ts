import { CodeDetail } from '@/common/entity/code-detail.entity'
import { MASTER_CODES } from '@/common/entity/code-master.entity'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { IsEnum, IsNotEmpty } from 'class-validator'

export class CodeReqParamDto {
  @ApiProperty({ description: '마스터 코드', enum: MASTER_CODES })
  @IsNotEmpty()
  @IsEnum(MASTER_CODES)
  masterCode: MASTER_CODES
}

export class CodeDetailItem {
  @ApiProperty()
  pid: string

  @ApiProperty()
  detailCode: string

  @ApiProperty()
  name: string

  @ApiProperty()
  codeDetailInfoJson: any

  @ApiPropertyOptional({ nullable: true })
  deletedAt: Date | null

  constructor(codeDetail: CodeDetail) {
    this.pid = codeDetail.pid
    this.detailCode = codeDetail.detailCode
    this.name = codeDetail.name
    this.codeDetailInfoJson = codeDetail.codeDetailInfoJson
    this.deletedAt = codeDetail.deletedAt
  }
}

class CodeDetailData {
  @ApiProperty({ type: [CodeDetailItem], description: '코드 상세 목록' })
  codeDetails: CodeDetailItem[]
}

export class CodeDetailResDto {
  @ApiProperty({ type: CodeDetailData, description: '코드 상세 데이터' })
  data: CodeDetailData

  constructor(codeDetails: CodeDetail[]) {
    this.data = {
      codeDetails: codeDetails.map(codeDetail => new CodeDetailItem(codeDetail)),
    }
  }
}
