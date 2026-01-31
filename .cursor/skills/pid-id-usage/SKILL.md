---
name: pid-id-usage
description: PID and ID usage principles
---
# PID and ID Usage Principles

## Basic Principles

### PID (Public ID)
- **Used everywhere exposed to users**
- API endpoint parameters (public APIs)
- API response data
- Communication with external systems
- When user identification needed in logs

### ID (Internal ID)
- **Used only inside code**
- Database query conditions (`where: { id }`)
- Service method parameters (internal calls)
- Queue job data (`{ id: number }`)
- When creating queue jobId (`jobId = \`prefix-${entity.id}\``)
- Queue data processing in processor (`job.data.id`)
- Internal logic and business logic

## Specific Rules

### 1. API Controller
```typescript
// ✅ Public API - Use PID
@Get('pid/:pid')
@Public()
async getSajuByPid(@Param('pid') pid: string) {
  return this.sajuService.getSajuByPid(pid)
}

// ✅ Authenticated API - Use ID (handled internally as id)
@Get(':id')
async getSaju(@Param('id', ParseIntPipe) id: number) {
  return this.sajuService.getSaju(id, user.id)
}
```

### 2. Service Layer
```typescript
// ✅ User-exposed method - Use PID
async getSajuByPid(pid: string) {
  const saju = await this.sajuRepository.findOne({
    where: { pid }, // Query with PID
  })
}

// ✅ Internal method - Use ID
async getSaju(id: number) {
  const saju = await this.sajuRepository.findOne({
    where: { id }, // Query with ID
  })
}
```

### 3. Queue Jobs
```typescript
// ✅ Queue type definition - Use ID
private readonly sajuQueue: Queue<{ id: number }>

// ✅ Add job to queue - Use ID
await this.sajuQueue.add('', { id: saju.id }, { jobId: `saju-${saju.id}` })

// ✅ Process in processor - Use ID
async process(job: Job<{ id: number }>, token?: string) {
  await this.sajuQueueService.handleSaju(job.data.id)
}
```

### 4. Database Queries
```typescript
// ✅ Internal code - Use ID
const saju = await this.sajuRepository.findOne({
  where: { id: sajuId },
})

// ✅ User-exposed - Use PID
const saju = await this.sajuRepository.findOne({
  where: { pid },
})
```

### 5. Logging
```typescript
// ✅ Internal log - Use ID
this.logger.log(`Recovering job for saju: ${saju.id}`)

// ✅ User-related log - Use PID (when needed)
this.logger.log(`User requested saju: ${saju.pid}`)
```

## Notes

1. **Never mix**: Don't mix pid and id in the same context.
2. **Type consistency**: Clearly distinguish in Queue types, Job types, etc.
3. **Clear conversion points**: Clearly define where PID and ID are converted, avoid unnecessary conversions.
4. **Security**: Never expose internal ID externally.

## Exceptions

- Using pid as referenceId in internal transactions like point deduction is allowed (for external tracking)
- Using id in logs for debugging purposes is allowed
