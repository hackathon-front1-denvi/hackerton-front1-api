import { LoggerService } from '@/common/logger'
import * as toss from '@toss/nestjs-aop'
import { createDecorator } from '@toss/nestjs-aop'
import { Job } from 'bullmq'

export type ProcessArgs = [job: Job, token?: string]
export type ProcessFunction = (...processArgs: ProcessArgs) => Promise<any>

export const QUEUE_PROCESS_LOGGING_DECORATOR = Symbol('QUEUE_PROCESS_LOGGING_DECORATOR')

@toss.Aspect(QUEUE_PROCESS_LOGGING_DECORATOR)
export class QueueProcessLoggingDecorator implements toss.LazyDecorator<ProcessFunction, void> {
  constructor(private readonly loggerService: LoggerService) {}

  wrap({ method, methodName, instance }: toss.WrapParams<ProcessFunction, void>) {
    return async (...processArgs: ProcessArgs) => {
      const className = instance.constructor.name
      const start = Date.now()
      const [job, token] = processArgs
      const data = job.data
      try {
        this.loggerService.info(`${className} ${methodName} start`, {
          start,
          data,
          token,
          isBatchLog: true,
        })
        await method(...processArgs)
        const end = Date.now()
        this.loggerService.info(`${className} ${methodName} end`, {
          data,
          token,
          start,
          end,
          processTime: end - start,
          isBatchLog: true,
        })
      } catch (err) {
        const processTime = Date.now() - start
        this.loggerService.err(`${className} ${methodName} err`, {
          data,
          token,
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

export const QueueProcessLogging = () => createDecorator(QUEUE_PROCESS_LOGGING_DECORATOR)
