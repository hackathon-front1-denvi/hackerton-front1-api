import { Body, Controller, Delete, Get, Put, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { AuthGuard, CurrentUser } from '../auth/auth.guard'
import { AuthPayload } from '../auth/auth.interface'
import { UpdateProfileReqDto } from './dto/user.dto'
import { UserService } from './user.service'

@Controller('/users')
@ApiTags('Users')
@ApiBearerAuth('JWT-auth')
@UseGuards(AuthGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('/me')
  @ApiOperation({ summary: '내 정보 조회', description: '로그인한 사용자의 상세 정보를 조회합니다.' })
  @ApiResponse({ status: 200, description: '사용자 상세 조회 성공' })
  @ApiResponse({ status: 404, description: '사용자를 찾을 수 없음' })
  async detail(@CurrentUser() currentUser: AuthPayload) {
    const user = await this.userService.getUser(currentUser.id)
    return user
  }

  @Put('/me')
  @ApiOperation({ summary: '내 정보 수정', description: '로그인한 사용자의 프로필을 수정합니다.' })
  @ApiResponse({ status: 200, description: '사용자 정보 수정 성공' })
  @ApiResponse({ status: 400, description: '이메일로 가입한 계정은 이메일 변경 불가' })
  @ApiResponse({ status: 404, description: '사용자를 찾을 수 없음' })
  async updateProfile(@CurrentUser() currentUser: AuthPayload, @Body() body: UpdateProfileReqDto) {
    return await this.userService.updateProfile(currentUser.id, body)
  }

  @Delete('/me')
  @ApiOperation({ summary: '회원 탈퇴', description: '로그인한 사용자를 탈퇴 처리합니다.' })
  @ApiResponse({ status: 200, description: '사용자 탈퇴 성공' })
  @ApiResponse({ status: 404, description: '사용자를 찾을 수 없음' })
  async withdraw(@CurrentUser() currentUser: AuthPayload) {
    await this.userService.withdrawUser(currentUser.id)
  }
}
