---
name: code-review
description: Review code based on the following checklist
disable-model-invocation: true
---
# Code Review

Review code based on the following checklist:

## General Checklist

- [ ] Does code follow project coding style?
- [ ] Is Prettier formatting applied?
- [ ] Are there unnecessary comments or debug code?
- [ ] Are there hardcoded values? (Use ConfigModule for configuration values)

## NestJS-Specific Checklist

- [ ] Is `@UseGuards(AuthGuard)` applied to Controller?
- [ ] Is `@HasPermission()` decorator used when needed?
- [ ] Are appropriate validation decorators applied to DTOs?
- [ ] Does Service have `@Injectable()` decorator?
- [ ] Is `@Transactional()` used for operations requiring transactions?

## Type Safety

- [ ] Is `any` type usage minimized?
- [ ] Are appropriate type definitions in place?
- [ ] Is Null/Undefined handling appropriate?

## Security

- [ ] Is input validation appropriate?
- [ ] Is sensitive information not exposed in logs?
- [ ] Is SQL Injection prevented? (Use parameterized queries)

## Performance

- [ ] Are there no N+1 query problems?
- [ ] Are there no unnecessary data queries?
- [ ] Are appropriate indexes used?

## Error Handling

- [ ] Is `CustomHttpException` used?
- [ ] Are appropriate error codes used?
- [ ] Are error messages clear?

## Testing

- [ ] Is test code written?
- [ ] Are edge cases considered?
