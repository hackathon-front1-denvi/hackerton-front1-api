import { LoggerService } from '@/common/logger'
import * as toss from '@toss/nestjs-aop'
import { createDecorator } from '@toss/nestjs-aop'

export type ProduceArgs = []
export type ProduceFunction = (...produceArgs: ProduceArgs) => Promise<any>

export const QUEUE_PRODUCE_LOGGING_DECORATOR = Symbol('QUEUE_PRODUCE_LOGGING_DECORATOR')

@toss.Aspect(QUEUE_PRODUCE_LOGGING_DECORATOR)
export class QueueProduceLoggingDecorator implements toss.LazyDecorator<ProduceFunction, void> {
  constructor(private readonly loggerService: LoggerService) {}

  wrap({ method, methodName, instance }: toss.WrapParams<ProduceFunction, void>) {
    return async (...produceArgs: ProduceArgs) => {
      const start = Date.now()
      const className = instance.constructor.name
      try {
        this.loggerService.info(`${className} ${methodName} start`, {
          start,
          isBatchLog: true,
        })
        await method(...produceArgs)
        const end = Date.now()
        this.loggerService.info(`${className} ${methodName} end`, {
          start,
          end,
          processTime: end - start,
          isBatchLog: true,
        })
      } catch (err) {
        const processTime = Date.now() - start
        this.loggerService.err(`${className} ${methodName} err`, {
          start,
          processTime,
          err,
          isBatchLog: true,
        })
        throw err
      }
    }
  }
}

export const QueueProduceLogging = () => createDecorator(QUEUE_PRODUCE_LOGGING_DECORATOR)
