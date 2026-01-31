import { ApiProperty } from '@nestjs/swagger'
import { IsEmail, IsNotEmpty, IsString } from 'class-validator'

export class AuthEmailVerifyReqDto {
  @ApiProperty({ description: '이메일 인증 토큰', example: 'verification_token_string' })
  @IsNotEmpty()
  @IsString()
  token: string
}

export class AuthResendEmailVerifyReqDto {
  @ApiProperty({ description: '이메일 주소', example: 'user@example.com' })
  @IsNotEmpty()
  @IsEmail()
  email: string
}
