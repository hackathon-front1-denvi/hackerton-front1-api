import { APP } from '@/app.config'
import tracer, { Span } from 'dd-trace'
import { Request } from 'express'

tracer.init({
  // winston logger auto-injection (Object.assign(info, { dd: { trace_id: string, span_id: string... }})
  logInjection: true,
  version: APP.BUILD_VERSION,
})

tracer.use('express', {
  hooks: {
    request: (span: Span, req: Request) => {
      span.addTags({
        req: {
          headers: req.headers,
          url: req.url,
          params: req.params,
          body: req.body,
          query: req.query,
        },
      })
    },
  },
})

export default tracer
