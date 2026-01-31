import { Controller, Get } from '@nestjs/common'
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { IgnoreLogging } from './common/response'

@Controller()
@ApiTags('Health')
@IgnoreLogging()
export class AppController {
  @Get('/health')
  @ApiOperation({ summary: '헬스체크', description: '서버 상태를 확인합니다.' })
  @ApiResponse({ status: 200, description: '서버가 정상 작동 중입니다.', type: String })
  health(): string {
    return 'OK'
  }
}
