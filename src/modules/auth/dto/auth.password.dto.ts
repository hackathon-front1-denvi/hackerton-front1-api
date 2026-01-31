import { ApiProperty } from '@nestjs/swagger'
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator'

export class AuthForgotPasswordReqDto {
  @ApiProperty({ description: '이메일 주소', example: 'user@example.com' })
  @IsNotEmpty()
  @IsEmail()
  email: string
}

export class AuthResetPasswordReqDto {
  @ApiProperty({ description: '비밀번호 재설정 토큰', example: 'reset_token_string' })
  @IsNotEmpty()
  @IsString()
  token: string

  @ApiProperty({ description: '새 비밀번호 (최소 8자)', example: 'newpassword123', minLength: 8 })
  @IsNotEmpty()
  @IsString()
  @MinLength(8)
  newPassword: string
}
