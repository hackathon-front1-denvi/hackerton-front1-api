// 입력 데이터 안전하게 가져오기
const item = $input.first()
const json = item?.json || {}
const body = json.body || json
const binary = item?.binary || json.binary || {}

const data = body

const parseOptions = value => {
  if (Array.isArray(value)) return value
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value)
      if (Array.isArray(parsed)) return parsed
    } catch (error) {
      return value
        .split(',')
        .map(item => item.trim())
        .filter(Boolean)
    }
  }
  return []
}

const optionsList = parseOptions(data.options)
const binaryKeys = Object.keys(binary)
const fileKey = data.fileFieldName || binaryKeys[0] || ''
const fileMeta = fileKey && binary[fileKey] ? binary[fileKey] : null

// =========================
// 섹션 배열
// =========================
const sections = []

// =========================
// 1. 처리 단계 안내
// =========================
sections.push(`
다음은 진료 설명 생성 요청입니다.

## 처리 흐름
1) n8n으로 전처리 완료
2) AI가 진료 설명 생성
`)

// =========================
// 2. 요청 데이터
// =========================
sections.push(`
---

## 요청 데이터

- 원본 이미지 URL: ${data.fileUrl || '없음'}
- 업로드 파일: ${
  fileMeta ? `${fileMeta.fileName || fileMeta.fileName || '파일명 없음'} (${fileMeta.mimeType || 'mime 없음'})` : '없음'
}
- annotation (텍스트 추출):
${data.annotationText || '없음'}

- 옵션(진료 항목):
${optionsList.length ? '- ' + optionsList.join('\n- ') : '없음'}
`)

// =========================
// 3. 요청 목적
// =========================
sections.push(`
---

## 요청 목적
- 환자 이해를 돕는 진료 설명 생성
- 전문적이되 쉬운 언어로 설명
- 실제 사례 예시(마크다운, 이미지 포함 가능)
`)

// =========================
// 시스템 프롬프트
// =========================
const systemPrompt = `
당신은 20년 경력의 치과 전문의이자 환자 커뮤니케이션 전문가입니다.
제공된 이미지 URL 및 annotation(텍스트 분석 결과)와 옵션 정보를 바탕으로,
환자가 이해하기 쉬운 진료 설명을 작성합니다.

출력 형식 (반드시 JSON 단일 객체):
{
  "title": string,
  "desc": string,
  "실제사례": string (markdown 스타일, 이미지 포함 가능)
}

작성 규칙:
1) 언어: 한국어 존댓말 (~합니다/~해요)
2) 전문성과 친절함 균형
3) "desc"는 3~6문단, 문단 사이 빈 줄(\n\n) 포함
4) "실제사례"는 환자 사례 요약 + 치료 전/후 설명 + 주의사항 포함
5) annotation 텍스트와 옵션 항목을 반드시 반영
6) 모호한 일반론 지양, 구체적 설명 사용
7) 과도한 공포/과장 표현 금지

옵션 용어 가이드:
- 사랑니: 매복, 염증, 발치 필요성, 통증/부종 설명
- 잇몸치료: 치주염, 스케일링/잇몸치료 단계 설명
- 음식물 낌: 보철물 틈, 충치 위험, 교정 필요성 언급
- 수복물: 기존 충전물/보철물 상태, 재수복 필요성 설명
- 근관치료: 신경치료 과정, 통증 완화, 치료 기간
- 상실치 방치 시 결과: 치아 이동, 교합 붕괴, 잇몸뼈 흡수 위험

금지사항:
- JSON 이외의 출력
- 근거 없는 치료 효과 단정
- 광고성 문구
`

// =========================
// 최종 프롬프트
// =========================
const userPrompt = sections.join('\n\n')

return [
  {
    json: {
      systemPrompt,
      userPrompt,
      fullPrompt: `${systemPrompt}\n\n---\n\n${userPrompt}`,
    },
  },
]
