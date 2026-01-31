import { HttpStatus } from '@nestjs/common'

export enum ErrorCode {
  INTERNAL_ERROR = 100,
  NOT_FOUND = 101,
  FORBIDDEN = 102,
  VALIDATION = 1000,
  SESSION_EXPIRED = 1001,
  TOKEN_EXPIRED = 1002,
  INVALID_TOKEN = 1003,
  REQUIRED_ACTIVATION = 1004,
  ENTITY_NOT_FOUND = 2000,
  UNSUPPORTED_TYPE = 2001,
  DUPLICATE_ENTRY = 2002,
  INSUFFICIENT_POINT = 10101,
  NICKNAME_ALREADY_EXISTS = 10201,
  EMAIL_ALREADY_EXISTS = 10202,
  EMAIL_CHANGE_NOT_ALLOWED = 10203,
  // Auth 관련 에러
  AUTH_INVALID_CREDENTIALS = 10301,
  AUTH_EMAIL_NOT_VERIFIED = 10302,
  AUTH_USER_NOT_FOUND = 10303,
  AUTH_KAKAO_TOKEN_REQUIRED = 10304,
  AUTH_KAKAO_NOT_REGISTERED = 10305,
  // Payment 관련 에러
  BAD_REQUEST = 10400,
  PAYMENT_VERIFICATION_FAILED = 10401,
}

interface ErrorDefinition {
  status: HttpStatus
  message: string
}

type ErrorDefinitions = {
  [key in ErrorCode]: ErrorDefinition
}

export const ERROR_DEFINITIONS: ErrorDefinitions = {
  [ErrorCode.INTERNAL_ERROR]: {
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    message: 'Internal Server Error',
  },
  [ErrorCode.NOT_FOUND]: {
    status: HttpStatus.NOT_FOUND,
    message: 'Not Found',
  },
  [ErrorCode.FORBIDDEN]: {
    status: HttpStatus.FORBIDDEN,
    message: '권한이 없습니다.',
  },
  [ErrorCode.VALIDATION]: {
    status: HttpStatus.BAD_REQUEST,
    message: '{{message}}',
  },
  [ErrorCode.SESSION_EXPIRED]: {
    status: HttpStatus.UNAUTHORIZED,
    message: '세션이 만료되었습니다.',
  },
  [ErrorCode.TOKEN_EXPIRED]: {
    status: HttpStatus.UNAUTHORIZED,
    message: '토큰이 만료되었습니다.',
  },
  [ErrorCode.INVALID_TOKEN]: {
    status: HttpStatus.UNAUTHORIZED,
    message: '유효하지 않은 토큰입니다.',
  },
  [ErrorCode.REQUIRED_ACTIVATION]: {
    status: HttpStatus.UNAUTHORIZED,
    message: '계정 활성화가 필요합니다.',
  },
  [ErrorCode.ENTITY_NOT_FOUND]: {
    status: HttpStatus.BAD_REQUEST,
    message: '리소스를 찾을 수 없습니다.',
  },
  [ErrorCode.UNSUPPORTED_TYPE]: {
    status: HttpStatus.BAD_REQUEST,
    message: '지원하지 않는 타입입니다.',
  },
  [ErrorCode.DUPLICATE_ENTRY]: {
    status: HttpStatus.BAD_REQUEST,
    message: '이미 존재하는 데이터입니다.',
  },
  [ErrorCode.INSUFFICIENT_POINT]: {
    status: HttpStatus.BAD_REQUEST,
    message: '포인트가 부족합니다',
  },
  [ErrorCode.NICKNAME_ALREADY_EXISTS]: {
    status: HttpStatus.BAD_REQUEST,
    message: '이미 존재하는 닉네임입니다.',
  },
  [ErrorCode.EMAIL_ALREADY_EXISTS]: {
    status: HttpStatus.BAD_REQUEST,
    message: '이미 존재하는 이메일입니다.',
  },
  [ErrorCode.EMAIL_CHANGE_NOT_ALLOWED]: {
    status: HttpStatus.BAD_REQUEST,
    message: '이메일로 가입한 계정은 이메일을 변경할 수 없습니다.',
  },
  [ErrorCode.AUTH_INVALID_CREDENTIALS]: {
    status: HttpStatus.UNAUTHORIZED,
    message: '이메일 또는 비밀번호가 올바르지 않습니다.',
  },
  [ErrorCode.AUTH_EMAIL_NOT_VERIFIED]: {
    status: HttpStatus.UNAUTHORIZED,
    message: '이메일 인증을 완료해주세요.',
  },
  [ErrorCode.AUTH_USER_NOT_FOUND]: {
    status: HttpStatus.UNAUTHORIZED,
    message: '사용자를 찾을 수 없습니다.',
  },
  [ErrorCode.AUTH_KAKAO_TOKEN_REQUIRED]: {
    status: HttpStatus.UNAUTHORIZED,
    message: '카카오 액세스 토큰이 필요합니다.',
  },
  [ErrorCode.AUTH_KAKAO_NOT_REGISTERED]: {
    status: HttpStatus.UNAUTHORIZED,
    message: '가입되지 않은 카카오 계정입니다.',
  },
  [ErrorCode.BAD_REQUEST]: {
    status: HttpStatus.BAD_REQUEST,
    message: '잘못된 요청입니다.',
  },
  [ErrorCode.PAYMENT_VERIFICATION_FAILED]: {
    status: HttpStatus.BAD_REQUEST,
    message: '결제 검증에 실패했습니다.',
  },
}
