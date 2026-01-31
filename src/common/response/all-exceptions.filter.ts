import { CustomHttpException } from '@/common/response/custom-http-exception'
import { ErrorCode } from '@/common/response/error-definitions'
import { ErrorResponse } from '@/common/response/response.interface'
import { ArgumentsHost, BadRequestException, Catch, ExceptionFilter, NotFoundException } from '@nestjs/common'
import tracer from 'dd-trace'
import { Request, Response } from 'express'

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(error: unknown, host: ArgumentsHost) {
    switch (host.getType()) {
      case 'http':
        return this.handleHttpException(error, host)
    }
  }

  static errorToException(error: unknown) {
    if (error instanceof BadRequestException) {
      const res: any = error.getResponse()

      // class-validator 에러라면 message가 배열 형태임
      if (typeof res === 'object' && Array.isArray(res.message)) {
        error = new CustomHttpException(ErrorCode.VALIDATION, {
          message: res.message,
        })
      }
    }
    const exception =
      error instanceof CustomHttpException
        ? error
        : error instanceof NotFoundException
          ? new CustomHttpException(ErrorCode.NOT_FOUND)
          : new CustomHttpException(ErrorCode.INTERNAL_ERROR)

    return exception
  }

  private handleHttpException(error: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const req = ctx.getRequest<Request>()
    const res = ctx.getResponse<Response>()

    const exception = AllExceptionsFilter.errorToException(error)

    const span = tracer.scope().active()
    const tid = span?.context().toTraceId() ?? ''
    const errorResponse: ErrorResponse = {
      error: {
        code: exception.code,
        message: exception.message,
      },
    }

    res.locals.error = error
    res.status(exception.getStatus()).json(errorResponse)
  }
}
