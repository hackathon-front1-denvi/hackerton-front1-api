import { CustomHttpException } from '@/common/response/custom-http-exception'
import { ErrorCode } from '@/common/response/error-definitions'
import { ArgumentMetadata, Injectable, ValidationPipe, ValidationPipeOptions } from '@nestjs/common'
import { plainToInstance } from 'class-transformer'
import { validate } from 'class-validator'

@Injectable()
export class DynamicDtoPipe extends ValidationPipe {
  constructor(
    private readonly fieldName: string,
    private readonly dtoMap: Record<string, any>,
    options?: ValidationPipeOptions,
  ) {
    super({
      transform: true,
      whitelist: true,
      ...options,
    })
  }

  async transform(value: any, metadata: ArgumentMetadata): Promise<any> {
    const type = value[this.fieldName]

    // type 값에 해당하는 DTO 클래스 찾기
    const dtoClass = this.dtoMap[type]
    if (!dtoClass) {
      throw new CustomHttpException(ErrorCode.UNSUPPORTED_TYPE)
    }

    // DTO로 변환 및 검증
    const dtoInstance = plainToInstance(dtoClass, value)
    const errors = await validate(dtoInstance)
    if (errors.length > 0) {
      throw new CustomHttpException(ErrorCode.VALIDATION, {
        message: errors.map(error => error.constraints).join(', '),
      })
    }
    return dtoInstance
  }
}
