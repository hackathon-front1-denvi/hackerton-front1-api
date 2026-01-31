import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Transform, Type } from 'class-transformer'
import { IsDateString, IsNumber, IsOptional, Max, Min } from 'class-validator'

export class SorterDto {
  @ApiProperty()
  field: string

  @ApiProperty({ enum: ['ASC', 'DESC'] })
  order: 'ASC' | 'DESC'
}

export class BaseListReqDto {
  @ApiPropertyOptional({ description: '현재 페이지 (0부터 시작)', example: 1, default: 1, minimum: 0 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  current: number = 1

  @ApiPropertyOptional({ description: '페이지 크기', example: 25, default: 25, minimum: 1, maximum: 100 })
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  pageSize: number = 25

  @ApiPropertyOptional({ description: '검색어', example: 'search term' })
  @IsOptional()
  q?: string

  @ApiPropertyOptional({ description: '상태 필터', example: 'active' })
  @IsOptional()
  status?: string

  @ApiPropertyOptional({ description: '원본 타입 필터', example: 'type1' })
  @IsOptional()
  origin_type?: string

  @ApiPropertyOptional({ description: '대상 타입 필터', example: 'type2' })
  @IsOptional()
  target_type?: string

  @ApiPropertyOptional({ description: '타입 필터', example: 'type' })
  @IsOptional()
  type?: string

  @ApiPropertyOptional({ description: '시작 날짜 (YYYY-MM-DD)', example: '2024-01-01' })
  @IsOptional()
  @IsDateString()
  startDate?: string

  @ApiPropertyOptional({ description: '종료 날짜 (YYYY-MM-DD)', example: '2024-12-31' })
  @IsOptional()
  @IsDateString()
  endDate?: string

  @ApiPropertyOptional({
    description: '정렬 옵션 (예: "field1:asc,field2:desc")',
    example: 'created_at:desc',
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value !== 'string') {
      return undefined
    }

    const sorters = value.split(',')
    if (sorters.length === 0) {
      return undefined
    }

    return sorters
      .map((v: string) => {
        const [field, order] = v.split(':')
        if (field && order && ['asc', 'desc'].includes(order.toLowerCase())) {
          return { field, order: order.toUpperCase() }
        }
        return undefined
      })
      .filter(v => v != null)
  })
  sorter?: SorterDto[]

  toOrder(): Record<string, 'ASC' | 'DESC'> | undefined {
    return this.sorter?.reduce(
      (acc, s) => {
        acc[s.field] = s.order
        return acc
      },
      {} as Record<string, 'ASC' | 'DESC'>,
    )
  }
}

export class BaseListResDto<T> {
  @ApiProperty({ description: '데이터 배열' })
  data: T[]

  @ApiPropertyOptional({ description: '전체 개수', example: 100 })
  total?: number
}
