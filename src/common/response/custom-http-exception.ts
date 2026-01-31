import { ERROR_DEFINITIONS, ErrorCode } from '@/common/response/error-definitions'
import { HttpException } from '@nestjs/common'
import { compile } from 'handlebars'
import { ErrorDetail } from './response.interface'

export class CustomHttpException extends HttpException {
  constructor(
    readonly code: ErrorCode,
    readonly args?: { [key: string]: string | number },
  ) {
    const errorDefinition = ERROR_DEFINITIONS[code]
    super({ code }, errorDefinition.status)
    this.message = CustomHttpException.formatMessage(errorDefinition.message, args)
  }

  static formatMessage = (template: string, placeholders?: { [key: string]: string | number }) => {
    const compiledTemplate = compile(template)
    return compiledTemplate(placeholders ?? {})
  }

  getResponse(): ErrorDetail {
    return {
      code: this.code,
      message: this.message,
    }
  }
}
