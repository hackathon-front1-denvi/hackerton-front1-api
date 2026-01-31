import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsString } from 'class-validator'

export class AuthLoginReqDto {
  @ApiProperty({ description: '로그인 토큰', example: 'login_token' })
  @IsNotEmpty()
  @IsString()
  token: string
}

export class AuthRefreshReqDto {
  @ApiProperty({ description: '리프레시 토큰', example: 'refresh_token_string' })
  @IsNotEmpty()
  @IsString()
  refreshToken: string
}
