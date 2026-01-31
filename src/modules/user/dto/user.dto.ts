import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { IsNotEmpty, IsOptional, IsString, Length } from 'class-validator'

export class UserDto {
  @ApiProperty()
  id: string

  @ApiProperty()
  created_at: string

  @ApiProperty()
  nickname: string

  @ApiProperty()
  email: string

  @ApiPropertyOptional()
  name: string
}

export class UpdateNicknameReqDto {
  @ApiProperty({ description: '닉네임 (2-20자)', example: 'new_nickname', minLength: 2, maxLength: 20 })
  @IsString()
  @IsNotEmpty()
  @Length(2, 20)
  nickname: string
}

export class UpdateProfileReqDto {
  @ApiProperty({ description: '닉네임 (2-20자)', example: 'new_nickname', minLength: 2, maxLength: 20 })
  @IsString()
  @IsNotEmpty()
  @Length(2, 20)
  nickname: string

  @ApiPropertyOptional({ description: '이름 (1-50자)', example: '홍길동', minLength: 1, maxLength: 50 })
  @IsString()
  @IsOptional()
  @Length(1, 50)
  name?: string

  @ApiPropertyOptional({ description: '이메일', example: 'example@email.com' })
  @IsString()
  @IsOptional()
  email?: string

  @ApiPropertyOptional({ description: '연락처 (숫자만, 10-11자)', example: '01012345678' })
  @IsString()
  @IsOptional()
  @Length(10, 11)
  phone?: string
}
