import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { IsDateString, IsEmail, IsIn, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator'

export class AuthEmailRegisterReqDto {
  @ApiProperty({ description: '이메일 주소', example: 'user@example.com' })
  @IsNotEmpty()
  @IsEmail()
  email: string

  @ApiProperty({
    description: '비밀번호 (최소 8자)',
    example: 'password123',
    minLength: 8,
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(8)
  password: string

  @ApiProperty({ description: '닉네임', example: 'nickname' })
  @IsNotEmpty()
  @IsString()
  nickname: string

  @ApiProperty({ description: '전화번호', example: 'phone' })
  @IsNotEmpty()
  @IsString()
  phone: string

  @ApiPropertyOptional({ description: '이름', example: '홍길동' })
  @IsString()
  @IsOptional()
  name?: string

  @ApiPropertyOptional({ description: '레퍼럴 코드 (친구 추천 코드)', example: 'ABC12' })
  @IsString()
  @IsOptional()
  referredByCode?: string

  @ApiPropertyOptional({ description: '성별', example: 'M', enum: ['M', 'F'] })
  @IsString()
  @IsOptional()
  @IsIn(['M', 'F'])
  gender?: string

  @ApiPropertyOptional({ description: '생일 (YYYY-MM-DD 형식)', example: '1990-01-15' })
  @IsDateString()
  @IsOptional()
  birthday?: string
}

export class AuthEmailLoginReqDto {
  @ApiProperty({ description: '이메일 주소', example: 'user@example.com' })
  @IsNotEmpty()
  @IsEmail()
  email: string

  @ApiProperty({ description: '비밀번호', example: 'password123' })
  @IsNotEmpty()
  @IsString()
  password: string
}

export class AuthKakaoLoginReqDto {
  @ApiProperty({ description: '카카오 액세스 토큰', example: 'kakao_access_token' })
  @IsNotEmpty()
  @IsString()
  accessToken: string
}

export class AuthKakaoRegisterReqDto {
  @ApiProperty({ description: '카카오 액세스 토큰', example: 'kakao_access_token' })
  @IsNotEmpty()
  @IsString()
  accessToken: string

  @ApiProperty({ description: '닉네임', example: 'nickname' })
  @IsNotEmpty()
  @IsString()
  nickname: string

  @ApiPropertyOptional({ description: '이름', example: '홍길동' })
  @IsString()
  @IsOptional()
  name?: string

  @ApiPropertyOptional({ description: '레퍼럴 코드 (친구 추천 코드)', example: 'ABC12' })
  @IsString()
  @IsOptional()
  referredByCode?: string

  @ApiPropertyOptional({ description: '성별', example: 'M', enum: ['M', 'F'] })
  @IsString()
  @IsOptional()
  @IsIn(['M', 'F'])
  gender?: string

  @ApiPropertyOptional({ description: '생일 (YYYY-MM-DD 형식)', example: '1990-01-15' })
  @IsDateString()
  @IsOptional()
  birthday?: string
}
