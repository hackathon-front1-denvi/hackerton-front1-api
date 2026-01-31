import { customAlphabet } from 'nanoid'

const nanoId = customAlphabet('0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', 6)

/**
 * 레퍼럴 코드 생성 (nanoid 사용)
 * @returns 6자리 랜덤 문자열 (0-9, a-z, A-Z)
 *
 * 예시: "a1B2c3", "XyZ9Ab"
 *
 * nanoid는 충돌 확률이 매우 낮은 랜덤 ID 생성기입니다.
 * 62^6 = 56,800,235,584 (약 568억 개) - 충분한 조합 수
 */
export function generateReferralCode(): string {
  return nanoId()
}
