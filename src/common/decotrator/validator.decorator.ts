import { registerDecorator, ValidationArguments, ValidationOptions } from 'class-validator'
import { isValid, parse } from 'date-fns'

export function IsDateFormat(format: string, validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'IsDateFormat',
      target: object.constructor,
      propertyName,
      options: {
        message: 'Date 형식이 잘못되었습니다',
        ...validationOptions,
      },
      constraints: [],
      validator: {
        validate(value: any, args: ValidationArguments) {
          return value != null && isValid(parse(value, format, new Date()))
        },
      },
    })
  }
}

export function IsLessThanOrEqualTo(relatedPropertyName: string, validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'IsLessThanOrEqualTo',
      target: object.constructor,
      propertyName,
      constraints: [relatedPropertyName],
      options: {
        ...validationOptions,
      },
      validator: {
        validate(value: any, args: ValidationArguments) {
          const [relatedProp] = args.constraints
          const relatedValue = (args.object as any)?.[relatedProp]

          if (value == null || relatedValue == null) return true
          if (typeof value !== 'number' || typeof relatedValue !== 'number') return false

          return value <= relatedValue
        },
        defaultMessage(args: ValidationArguments) {
          const [relatedProp] = args.constraints
          return `${args.property}는 ${relatedProp} 보다 작거나 같아야 합니다`
        },
      },
    })
  }
}
