---
name: exception-handling
description: Exception handling rules and patterns
---
# Exception Handling Rules

## Basic Principles

### Avoid Unnecessary try-catch
Unless special cases, don't use try-catch. All exceptions are handled by `AllExceptionsFilter`.

**Reasons**:
- Remove duplicate exception handling code
- Consistent exception handling
- Unexpected exceptions are considered design errors

## Exception Handling Flow

```
Exception occurs
  ↓
AllExceptionsFilter.catch()
  ↓
Is CustomHttpException?
  ├─ Yes → Handle as known HTTP exception (use status code from error-definitions.ts)
  └─ No  → 500 Internal Server Error (unexpected exception)
```

## CustomHttpException Usage

### ErrorCode Definition
Define ErrorCode enum and ERROR_DEFINITIONS in `common/response/error-definitions.ts`:

```typescript
export enum ErrorCode {
  ENTITY_NOT_FOUND = 2000,
  VALIDATION = 1000,
  INSUFFICIENT_POINT = 10101
}

export const ERROR_DEFINITIONS: ErrorDefinitions = {
  [ErrorCode.ENTITY_NOT_FOUND]: {
    status: HttpStatus.BAD_REQUEST,
    message: 'Resource not found.'
  }
}
```

### Throwing Exceptions

**Basic Usage (using default message from error definition)**
```typescript
if (!user) {
  throw new CustomHttpException(ErrorCode.ENTITY_NOT_FOUND)
}

if (balance < amount) {
  throw new CustomHttpException(ErrorCode.INSUFFICIENT_POINT)
}
```

**When Dynamic Message is Needed (must pass as object)**
```typescript
// ✅ Correct usage - second parameter must be object
throw new CustomHttpException(ErrorCode.VALIDATION, { message: 'Invalid email format' })
throw new CustomHttpException(ErrorCode.BAD_REQUEST, { message: 'Not a point charge product' })

// ❌ Incorrect usage - direct string passing prohibited
throw new CustomHttpException(ErrorCode.VALIDATION, 'Invalid email format')
throw new CustomHttpException(ErrorCode.BAD_REQUEST, 'Not a point charge product')
```

**Important**: CustomHttpException's second parameter is `{ [key: string]: string | number }` type, so passing string directly causes type error. Must pass as `{ message: "..." }` object.

## Cases Where try-catch is Needed

### 1. External API Calls
```typescript
try {
  const response = await axios.post(url, data)
  return response.data
} catch (error) {
  // External API failure is predictable business logic
  throw new CustomHttpException(ErrorCode.EXTERNAL_API_ERROR)
}
```

### 2. File I/O
```typescript
try {
  const file = await fs.readFile(path)
  return file
} catch (error) {
  throw new CustomHttpException(ErrorCode.FILE_NOT_FOUND)
}
```

### 3. JSON Parsing (Inside Entity Methods)
```typescript
decryptSupplierInfo(key: string, iv: string) {
  try {
    const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv)
    let decrypted = decipher.update(
      this.po_supplier_info_encrypted,
      'base64',
      'utf8'
    )
    decrypted += decipher.final('utf8')
    this.po_supplier_info_json = JSON.parse(decrypted)
  } catch (err) {
    // Decryption failure is data issue, handle as null
    console.error('Failed to decrypt and parse supplier info:', err)
    this.po_supplier_info_json = null
  }
}
```

## Incorrect Exception Handling

### ❌ Unnecessary try-catch
```typescript
// Bad example
async getUser(id: number) {
  try {
    const user = await this.userRepository.findOne({ where: { id } })
    if (!user) {
      throw new CustomHttpException(ErrorCode.ENTITY_NOT_FOUND)
    }
    return user
  } catch (error) {
    // Already CustomHttpException, unnecessary
    throw error
  }
}
```

### ✅ Correct Exception Handling
```typescript
// Good example
async getUser(id: number) {
  const user = await this.userRepository.findOne({ where: { id } })
  if (!user) {
    throw new CustomHttpException(ErrorCode.ENTITY_NOT_FOUND)
  }
  return user
}
```

## AllExceptionsFilter Behavior

### CustomHttpException Handling
```typescript
// When CustomHttpException
error = new CustomHttpException(ErrorCode.ENTITY_NOT_FOUND)
// → Use status code and message from error-definitions.ts
// → HttpStatus.BAD_REQUEST (400)
```

### Unknown Exception Handling
```typescript
// When not CustomHttpException
error = new Error('Unexpected error')
// → ErrorCode.INTERNAL_ERROR (500)
// → 'Internal Server Error'
```

## Notes

1. **Throw exceptions immediately**: Throw immediately on validation failure, avoid complex nested logic
2. **Centralized error codes**: All error codes defined in `error-definitions.ts`
3. **Handle only predictable exceptions**: Unexpected exceptions return 500
4. **Logging**: Automatically logged by AllExceptionsFilter, no need for duplicate logging in Service
