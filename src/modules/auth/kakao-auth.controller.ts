import { ConfigService } from '@/common/config'
import { LoggerService } from '@/common/logger'
import { Controller, Get, Query, Res } from '@nestjs/common'
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger'
import type { Response } from 'express'
import { KakaoAuthService } from './kakao-auth.service'

@Controller('/auth')
@ApiTags('Auth - Kakao')
export class KakaoAuthController {
  constructor(
    private readonly kakaoAuthService: KakaoAuthService,
    private readonly configService: ConfigService,
    private readonly loggerService: LoggerService,
  ) {}

  @Get('/kakao')
  @ApiOperation({
    summary: '카카오 OAuth 인가 시작',
    description: '카카오 OAuth 인가 URL로 리다이렉트합니다.',
  })
  @ApiQuery({
    name: 'state',
    required: false,
    description: '상태 값 (CSRF 방지용)',
  })
  @ApiQuery({
    name: 'referredByCode',
    required: false,
    description: '레퍼럴 코드 (친구 추천 코드)',
  })
  async kakaoLogin(
    @Query('state') state?: string,
    @Query('referredByCode') referredByCode?: string,
    @Res() res?: Response,
  ) {
    try {
      const { url } = await this.kakaoAuthService.getKakaoAuthUrl(state, {
        referredByCode,
      })
      return res?.redirect(url) || { redirectUrl: url }
    } catch (error: any) {
      this.loggerService.err('[KakaoAuthController] 카카오 인가 URL 생성 실패', {
        error: error.message || error,
        stack: error.stack,
      })
      const frontendUrl = await this.configService.get('frontendUrl')
      return (
        res?.redirect(`${frontendUrl}/auth/error?reason=authorize_error`) || {
          error: '인가 오류',
        }
      )
    }
  }

  @Get('/kakao/callback')
  @ApiOperation({
    summary: '카카오 OAuth 콜백',
    description: '카카오 OAuth 인증 후 콜백을 처리합니다.',
  })
  @ApiQuery({ name: 'code', required: false, description: '인가 코드' })
  @ApiQuery({ name: 'error', required: false, description: '에러 코드' })
  @ApiQuery({
    name: 'error_description',
    required: false,
    description: '에러 설명',
  })
  @ApiQuery({ name: 'state', required: false, description: '상태 값' })
  async kakaoCallback(
    @Query('code') code?: string,
    @Query('error') error?: string,
    @Query('error_description') errorDescription?: string,
    @Query('state') state?: string,
    @Res() res?: Response,
  ) {
    try {
      if (error) {
        this.loggerService.err('[KakaoAuthController] 카카오 콜백 에러', {
          error,
          errorDescription,
        })
      }

      const { redirectUrl } = await this.kakaoAuthService.handleKakaoCallback(code, error, errorDescription, state)
      return res?.redirect(redirectUrl) || { redirectUrl }
    } catch (error: any) {
      this.loggerService.err('[KakaoAuthController] 카카오 콜백 처리 실패', {
        error: error.message || error,
        stack: error.stack,
      })

      const frontendUrl = await this.configService.get('frontendUrl')
      const errorReason = encodeURIComponent(error.message || 'unknown_error')
      return (
        res?.redirect(`${frontendUrl}/auth/error?reason=${errorReason}`) || {
          error: error.message,
        }
      )
    }
  }
}
