---
name: security-audit
description: Check and fix security vulnerabilities in code
disable-model-invocation: true
---
# Security Audit

Check and fix security vulnerabilities in code.

## Main Checklist

### 1. Authentication and Authorization
- [ ] Is authentication applied to all API endpoints?
- [ ] Is permission-based access control properly implemented?
- [ ] Does JWT token validation work correctly?

### 2. Input Validation
- [ ] Are all user inputs validated through DTOs?
- [ ] Are parameterized queries used to prevent SQL Injection?
- [ ] Are input values escaped to prevent XSS attacks?

### 3. Sensitive Information
- [ ] Are passwords, API keys, etc. not hardcoded?
- [ ] Are environment variables or Secret Manager used?
- [ ] Is sensitive information not exposed in logs?
- [ ] Is system information not exposed in error messages?

### 4. Data Access
- [ ] Can users not access other users' data?
- [ ] Is row-level security properly implemented?
- [ ] Is soft delete applied to data that needs it?

### 5. Transactions
- [ ] Are transactions applied to data consistency-critical operations?
- [ ] Is Lock used for parts where race conditions can occur?

### 6. Error Handling
- [ ] Do error messages not expose system internal information?
- [ ] Are appropriate HTTP status codes used?

### 7. Dependencies
- [ ] Are there no known vulnerabilities in packages in use?
- [ ] Is `yarn audit` run regularly?

## Common Security Vulnerabilities

### SQL Injection
❌ **Bad Example**:
```typescript
const query = `SELECT * FROM users WHERE id = ${userId}`
```

✅ **Good Example**:
```typescript
const user = await this.userRepository.findOne({ where: { id: userId } })
// or
const user = await this.userRepository
  .createQueryBuilder('u')
  .where('u.id = :userId', { userId })
  .getOne()
```

### Hardcoded Passwords
❌ **Bad Example**:
```typescript
const apiKey = 'sk-1234567890abcdef'
```

✅ **Good Example**:
```typescript
const apiKey = this.configService.get('API_KEY')
```

### Sensitive Information Logging
❌ **Bad Example**:
```typescript
this.logger.info('User login', { password: user.password })
```

✅ **Good Example**:
```typescript
this.logger.info('User login', { userId: user.id })
// password is automatically filtered (LoggerModule configuration)
```

## Recommendations

1. **Regular Security Audits**: Periodically perform code reviews and security audits
2. **Dependency Updates**: Immediately update packages with known vulnerabilities
3. **Principle of Least Privilege**: Grant only minimum necessary permissions
4. **Security Headers**: Set appropriate security headers (Helmet, etc.)
5. **Rate Limiting**: Apply Rate Limiting to prevent API abuse
