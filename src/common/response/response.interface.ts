export interface DataResponse {
  data: any
}

export interface ErrorDetail {
  code: number
  message: string
}

export interface ErrorResponse {
  error: ErrorDetail
}

export const IGNORE_RESPONSE_INTERCEPTOR = 'IGNORE_RESPONSE_INTERCEPTOR'

export const IGNORE_LOGGING = 'IGNORE_LOGGING'
