import { ConfigService } from '@/common/config'
import { LoggerService } from '@/common/logger'
import { AuthTokenRepository } from '@/common/repository/auth-token.repo'
import { UserRepository } from '@/common/repository/user.repo'
import { CustomHttpException } from '@/common/response/custom-http-exception'
import { ErrorCode } from '@/common/response/error-definitions'
import { Inject, Injectable, forwardRef } from '@nestjs/common'
import axios, { AxiosError } from 'axios'
import { KakaoUserInfo } from './auth.interface'
import { AuthService } from './auth.service'

@Injectable()
export class KakaoAuthService {
  constructor(
    private readonly configService: ConfigService,
    private readonly userRepository: UserRepository,
    private readonly authTokenRepository: AuthTokenRepository,
    @Inject(forwardRef(() => AuthService))
    private readonly authService: AuthService,
    private readonly loggerService: LoggerService,
  ) {}

  // 카카오 인가 URL 생성
  async getKakaoAuthUrl(
    state?: string,
    additionalData?: {
      referredByCode?: string
    },
  ): Promise<{ url: string }> {
    const restApiKey = this.configService.getSync('kakaoRestApiKey')
    const callbackUrl = this.configService.getSync('kakaoCallbackUrl')

    if (!restApiKey || !callbackUrl) {
      throw new CustomHttpException(ErrorCode.VALIDATION, {
        message: '카카오 OAuth 설정이 누락되었습니다. KAKAO_REST_API_KEY와 KAKAO_CALLBACK_URL을 확인하세요.',
      })
    }

    // state에 레퍼럴 코드를 포함 (JSON 형식으로 인코딩)
    let finalState = state
    if (additionalData?.referredByCode) {
      const stateData = {
        csrf: state || '',
        referredByCode: additionalData.referredByCode,
      }
      finalState = Buffer.from(JSON.stringify(stateData)).toString('base64url')
    }

    const kakaoAuthUrl = `https://kauth.kakao.com/oauth/authorize?client_id=${restApiKey}&redirect_uri=${encodeURIComponent(callbackUrl)}&response_type=code${finalState ? `&state=${encodeURIComponent(finalState)}` : ''}`

    return { url: kakaoAuthUrl }
  }

  // 카카오 콜백 처리 및 리다이렉트 URL 생성
  async handleKakaoCallback(
    code?: string,
    error?: string,
    errorDescription?: string,
    state?: string,
  ): Promise<{ redirectUrl: string }> {
    const frontendUrl = await this.configService.get('frontendUrl')

    // 에러가 있는 경우
    if (error) {
      return {
        redirectUrl: `${frontendUrl}/auth/error?reason=${encodeURIComponent(error)}`,
      }
    }

    // 인가 코드가 없는 경우
    if (!code) {
      return {
        redirectUrl: `${frontendUrl}/auth/error?reason=no_code`,
      }
    }

    // 실제 요청 URL에서 redirect_uri 구성 (카카오가 리다이렉트한 URL과 일치해야 함)
    const callbackUrl = this.configService.getSync('kakaoCallbackUrl') || process.env.KAKAO_CALLBACK_URL

    // state에서 레퍼럴 코드 추출
    // 카카오가 리다이렉트할 때 state는 URL 인코딩되어 전달되므로, 먼저 디코딩 필요
    let referredByCode: string | undefined
    if (state) {
      try {
        // URL 디코딩 (카카오가 인코딩해서 보낼 수 있음)
        // 이미 디코딩된 경우를 대비해 try-catch로 감싸기
        let decodedState: string
        try {
          decodedState = decodeURIComponent(state)
        } catch {
          // 이미 디코딩된 경우 그대로 사용
          decodedState = state
        }

        // Base64URL 디코딩 및 JSON 파싱
        const stateData = JSON.parse(Buffer.from(decodedState, 'base64url').toString('utf-8'))
        referredByCode = stateData?.referredByCode
      } catch (error) {
        // state 파싱 실패 시 로그만 남기고 계속 진행 (레퍼럴 코드 없이)
        // state가 없거나 잘못된 형식이어도 로그인은 정상적으로 진행되어야 함
        this.loggerService.warn('[KakaoAuthService] state 파싱 실패', {
          state,
          error: error instanceof Error ? error.message : String(error),
        })
      }
    }

    // 인가 코드로 토큰 요청 및 사용자 정보 조회
    const { accessToken, refreshToken } = await this.kakaoOAuthCallback(code, callbackUrl, {
      referredByCode,
    })

    // accessToken과 refreshToken을 query parameter로 전달
    const redirectUrl = `${frontendUrl}/auth/callback?accessToken=${encodeURIComponent(accessToken)}&refreshToken=${encodeURIComponent(refreshToken)}${state ? `&state=${encodeURIComponent(state)}` : ''}`

    return { redirectUrl }
  }

  // 카카오 OAuth 콜백 처리 (인가 코드로 토큰 요청 및 사용자 정보 조회)
  async kakaoOAuthCallback(
    code: string,
    requestRedirectUri?: string,
    additionalData?: {
      referredByCode?: string
    },
  ): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      // 1. 인가 코드로 토큰 요청
      const restApiKey = this.configService.getSync('kakaoRestApiKey') || process.env.KAKAO_REST_API_KEY
      const clientSecret = this.configService.getSync('kakaoClientSecret') || process.env.KAKAO_CLIENT_SECRET
      const callbackUrl = this.configService.getSync('kakaoCallbackUrl') || process.env.KAKAO_CALLBACK_URL

      if (!restApiKey || !callbackUrl) {
        throw new CustomHttpException(ErrorCode.VALIDATION, {
          message: '카카오 OAuth 설정이 누락되었습니다. KAKAO_REST_API_KEY와 KAKAO_CALLBACK_URL을 확인하세요.',
        })
      }

      // redirect_uri는 인가 코드가 전달된 리다이렉트 URI와 정확히 일치해야 함
      // 요청에서 받은 redirect_uri가 있으면 사용, 없으면 설정값 사용
      const redirectUri = requestRedirectUri || callbackUrl

      // 카카오 OAuth 토큰 요청은 POST body에 form-urlencoded 형식으로 전달해야 함
      const formData = new URLSearchParams()
      formData.append('grant_type', 'authorization_code')
      formData.append('client_id', restApiKey)
      formData.append('redirect_uri', redirectUri)
      formData.append('code', code)

      // client_secret이 있으면 추가 (카카오 개발자 콘솔에서 활성화된 경우 필수)
      if (clientSecret && clientSecret.trim() !== '') {
        formData.append('client_secret', clientSecret.trim())
      }

      const requestBody = formData.toString()

      const tokenResponse = await axios.post<{
        access_token: string
        token_type: string
        refresh_token: string
        expires_in: number
        scope?: string
        refresh_token_expires_in: number
      }>('https://kauth.kakao.com/oauth/token', requestBody, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8',
        },
      })

      const kakaoAccessToken = tokenResponse.data.access_token
      const kakaoRefreshToken = tokenResponse.data.refresh_token

      // 2. 액세스 토큰으로 사용자 정보 조회
      const kakaoUserInfo = await this.getKakaoUserInfo(kakaoAccessToken)

      // 3. OAuth 사용자 정보로 변환 (카카오 계정 정보 포함)
      // 카카오 성별 변환 (MALE -> M, FEMALE -> F)
      const gender = kakaoUserInfo.kakao_account?.gender
        ? kakaoUserInfo.kakao_account.gender === 'MALE'
          ? 'M'
          : kakaoUserInfo.kakao_account.gender === 'FEMALE'
            ? 'F'
            : null
        : null

      const oauthUser = {
        provider: 'kakao' as const,
        providerId: kakaoUserInfo.id.toString(),
        email: kakaoUserInfo.kakao_account?.email ?? null,
        nickname: kakaoUserInfo.kakao_account?.profile?.nickname ?? kakaoUserInfo.properties?.nickname ?? null,
        profileImage:
          kakaoUserInfo.kakao_account?.profile?.profile_image_url ?? kakaoUserInfo.properties?.profile_image ?? null,
        phone: kakaoUserInfo.kakao_account?.phone_number ?? null,
        kakaoAccessToken,
        kakaoRefreshToken,
        kakaoProfile: kakaoUserInfo,
        referredByCode: additionalData?.referredByCode || null,
        gender: gender || null,
      }

      // 4. 로그인/회원가입 처리
      return await this.authService.signInWithOAuth(oauthUser)
    } catch (error) {
      const axiosError = error as AxiosError
      if (axiosError.response?.status === 401) {
        throw new CustomHttpException(ErrorCode.INVALID_TOKEN)
      }
      throw error
    }
  }

  // 카카오 사용자 정보 가져오기
  async getKakaoUserInfo(accessToken: string): Promise<KakaoUserInfo> {
    try {
      const response = await axios.get<KakaoUserInfo>('https://kapi.kakao.com/v2/user/me', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8',
        },
        params: {
          property_keys: [
            'kakao_account.email',
            'kakao_account.profile',
            'kakao_account.phone_number',
            'kakao_account.gender',
          ],
        },
      })
      return response.data
    } catch (error) {
      const axiosError = error as AxiosError
      if (axiosError.response?.status === 401) {
        throw new CustomHttpException(ErrorCode.INVALID_TOKEN)
      }
      if (axiosError.response?.status === 400) {
        throw new CustomHttpException(ErrorCode.INVALID_TOKEN)
      }
      if (axiosError.response?.status === 403) {
        throw new CustomHttpException(ErrorCode.INVALID_TOKEN)
      }
      throw new CustomHttpException(ErrorCode.INVALID_TOKEN)
    }
  }
}
