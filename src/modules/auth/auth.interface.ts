export class AuthPayload {
  id: number
  pid: string
  name: string
  permissions: any[]
}

export const AUTH_MODULE_OPTIONS = 'AUTH_MODULE_OPTIONS'

export interface AuthModuleOptions {
  sessionJwtSecretKey: string
  sessionJwtExpiresIn: string
  googleClientId: string
}

// 카카오 사용자 정보 인터페이스
export interface KakaoUserInfo {
  id: number
  kakao_account?: {
    email?: string
    email_needs_agreement?: boolean
    is_email_valid?: boolean
    is_email_verified?: boolean
    phone_number?: string
    phone_number_needs_agreement?: boolean
    profile?: {
      nickname?: string
      thumbnail_image_url?: string
      profile_image_url?: string
      is_default_image?: boolean
    }
    has_email?: boolean
    gender?: string // MALE, FEMALE
    gender_needs_agreement?: boolean
  }
  properties?: {
    nickname?: string
    profile_image?: string
    thumbnail_image?: string
  }
  connected_at?: string
  synched_at?: string
}
