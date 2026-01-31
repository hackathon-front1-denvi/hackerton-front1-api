import { Controller, Get, Param } from '@nestjs/common'
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger'
import { CodeService } from '../code/code.service'
import { CodeDetailResDto, CodeReqParamDto } from '../code/dto/code.dto'

@Controller('/public/codes')
@ApiTags('Public - Codes')
export class PublicCodeController {
  constructor(private readonly codeService: CodeService) {}

  @Get('/:masterCode')
  @ApiOperation({
    summary: '코드 상세 조회',
    description: '마스터 코드에 해당하는 상세 코드 목록을 조회합니다. (인증 불필요)',
  })
  @ApiParam({
    name: 'masterCode',
    description: '마스터 코드',
    enum: ['REFERRAL_BONUS'],
  })
  @ApiResponse({ status: 200, description: '코드 상세 조회 성공', type: CodeDetailResDto })
  @ApiResponse({ status: 404, description: '마스터 코드를 찾을 수 없음' })
  async getCodes(@Param() { masterCode }: CodeReqParamDto) {
    const detailCodes = await this.codeService.getDetailCodes(masterCode)
    return new CodeDetailResDto(detailCodes)
  }
}
