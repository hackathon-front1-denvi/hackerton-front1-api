---
name: nestjs-architecture
description: NestJS architecture patterns and coding rules
---
# NestJS Architecture and Coding Rules

## Project Overview
- **Framework**: NestJS 11.x with TypeScript
- **ORM**: TypeORM
- **Node Version**: 20
- **Package Manager**: Yarn

## Directory Structure
```
src/
├── common/          # Common modules
│   ├── config/      # Configuration
│   ├── dto/         # Common DTOs
│   ├── entity/      # TypeORM entities and related types
│   ├── repository/  # Custom repositories (DB custom logic)
│   ├── response/    # Response interceptors, exception filters
│   └── logger/      # Logging module
└── modules/         # NestJS module definitions
    └── {module}/
        ├── {module}.controller.ts
        ├── {module}.service.ts
        ├── {module}.module.ts
        ├── {module}.guard.ts (if needed)
        └── dto/
```

## Directory Organization Rules

### common/entity
- **TypeORM Entity definitions**: All Entity class definitions
- **Entity-related types**: Interfaces, types, enums related to Entity are defined in the same file
  ```typescript
  // po-supplier.entity.ts
  export interface PoSupplierInfoJson { ... }
  export enum PO_SUPPLIER_CODE { ... }
  export type PoSupplierInfoJson = ...
  
  @Entity('po_suppliers')
  export class PoSupplier extends BaseEntity { ... }
  ```
- **Entity methods**: Data transformation, encryption/decryption, calculation logic for Entity itself are defined as methods in Entity class
  - Example: `encryptSupplierInfo()`, `decryptSupplierInfo()`
  - **Reason**: Domain logic for that data, so Entity handling its own data is appropriate
  - Why Entity instead of Repository or Util: Data and logic handling it should be together for high cohesion

### common/repository
- **DB-related custom logic**: Complex queries that cannot be handled by TypeORM's default methods
- **Example**:
  ```typescript
  @CustomRepository(Account)
  export class AccountRepository extends Repository<Account> {
    async getUserPoint(userId: number): Promise<number> {
      // Complex query logic
    }
  }
  ```

### modules/
- **NestJS module definitions**: All feature modules are defined here
- **Structure**:
  ```
  modules/{moduleName}/
  ├── {moduleName}.controller.ts
  ├── {moduleName}.service.ts
  ├── {moduleName}.module.ts
  ├── {moduleName}.guard.ts (if needed)
  └── dto/
      ├── {moduleName}.create.dto.ts
      ├── {moduleName}.update.dto.ts
      └── {moduleName}.dto.ts
  ```

## Naming Conventions

### File Names
- **kebab-case**: `account.service.ts`, `user.controller.ts`
- DTO files: `{module}.{action}.dto.ts` (e.g., `account.charge.dto.ts`)

### Class Names
- **PascalCase**: `AccountService`, `UserController`
- Controller: `{Module}Controller`
- Service: `{Module}Service`
- DTO: `{Action}{Module}ReqDto` / `{Action}{Module}ResDto`

### Variables and Functions
- **camelCase**: `getUserPoint`, `currentBalance`

### Database Columns
- **snake_case**: `user_id`, `created_at`, `updated_at`
- All entities extend `BaseEntity` with `id`, `pid`, `created_at`, `updated_at`, `deleted_at`

## Code Style

### Prettier Settings
- Single quotes
- No semicolons
- No trailing commas
- Arrow function parameters always use parentheses
- Print width: 80
- Tab width: 2

### Import Order
1. `@/` path alias (internal modules)
2. `@nestjs/` (NestJS official packages)
3. External packages
4. Relative paths

### TypeScript Settings
- Use `@/*` path alias (`paths` in `tsconfig.json`)
- `strictNullChecks: true`
- `noImplicitAny: false` (current setting)

## Architecture Patterns

### 1. Controller
```typescript
@Controller('/resources')
@UseGuards(AuthGuard)
export class ResourceController {
  constructor(private readonly resourceService: ResourceService) {}

  @Get('/')
  @HasPermission(PO_PERMISSION_CODES.RESOURCE_READ)
  async list(@Query() query: ResourceListReqDto) {
    const { results, total } = await this.resourceService.getResources(query)
    return {
      data: results,
      total
    }
  }
}
```

**Rules**:
- All Controllers use `@UseGuards(AuthGuard)`
- Use `@HasPermission()` decorator when permissions are needed
- Response format: `{ data, total }`
- Parameters converted with `ParseIntPipe`

### 2. Service
```typescript
@Injectable()
export class ResourceService {
  constructor(
    private readonly resourceRepository: ResourceRepository
  ) {}

  // Public methods (top of class)
  public async getResources(query: ResourceListReqDto) {
    // Business logic
  }

  @Transactional()
  public async createResource(dto: CreateResourceReqDto) {
    // Business logic
  }

  // Private methods (bottom of class)
  private validateResource(data: any): boolean {
    // Validation logic
  }
}
```

**Rules**:
- `@Injectable()` decorator required
- Use constructor injection for dependencies
- Use `@Transactional()` decorator when transactions are needed
- Use custom Repository classes
- **Explicit access modifiers**: Specify `public`, `private`
  - `public` methods at top of class
  - `private` methods at bottom of class

### 3. DTO (Data Transfer Object)
```typescript
export class CreateResourceReqDto {
  @IsNotEmpty()
  @IsString()
  name: string

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  amount: number

  @IsOptional()
  @IsString()
  memo?: string
}
```

**Rules**:
- Validate with `class-validator` decorators
- Transform with `class-transformer`
- Request DTO: `{Action}{Module}ReqDto`
- Response DTO: `{Action}{Module}ResDto`
- List DTOs extend `BaseListReqDto`

### 4. Entity
```typescript
@Entity('table_name')
export class Resource extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  name: string

  @Column({ type: 'int' })
  user_id: number

  // Public methods (top of class)
  public getDisplayName(): string {
    return `${this.name} (${this.id})`
  }

  // Private methods (bottom of class)
  private validateData(): boolean {
    return this.name.length > 0
  }
}
```

**Rules**:
- All entities extend `BaseEntity`
- Column names use `snake_case`
- Register custom Repository with `@CustomRepository()` decorator
- **Entity-related type definitions**: Interfaces, types, enums related to Entity are defined in the same file
- **Entity methods**: Data transformation, encryption/decryption, calculation logic are defined as methods in Entity class
  - Example: `encryptSupplierInfo()`, `decryptSupplierInfo()` transformation logic
  - Why Entity instead of Repository or Util: Domain logic for that data, so Entity handling its own data is appropriate

### 5. Repository
```typescript
@CustomRepository(Resource)
export class ResourceRepository extends Repository<Resource> {
  async getResourcesByUserId(userId: number) {
    return this.find({ where: { user_id: userId } })
  }
}
```

**Rules**:
- Extend TypeORM's `Repository`
- Use `createQueryBuilder` for complex queries
- Use `setLock('pessimistic_write')` when row-level lock is needed

## Exception Handling

### Custom Exception Usage
```typescript
throw new CustomHttpException(ErrorCode.ENTITY_NOT_FOUND)
throw new CustomHttpException(ErrorCode.VALIDATION, {
  message: 'Validation failed'
})
```

**Rules**:
- Use `CustomHttpException`
- `ErrorCode` enum defined in `common/response/error-definitions.ts`
- Error messages managed centrally in `ERROR_DEFINITIONS`
- **Avoid unnecessary try-catch**: Don't use try-catch unless special cases, all exceptions handled by `AllExceptionsFilter`
  - `AllExceptionsFilter` handles `CustomHttpException` as known HTTP exceptions
  - Unknown exceptions return 500 error (assumes unexpected exceptions are design errors)
- Use try-catch only when needed (e.g., external API calls, file I/O)

## Logging

### Logger Service Usage
```typescript
this.loggerService.info('message', logData)
this.loggerService.warn('message', logData)
this.loggerService.err('message', logData)
```

**Rules**:
- Use `LoggerService` (Winston-based)
- Filter sensitive information (e.g., password)
- Exclude specific endpoints with `@IgnoreLogging()` decorator

## Transactions

### Transactional Decorator
```typescript
@Transactional()
async updateResource(id: number, dto: UpdateResourceReqDto) {
  // Executed within transaction
}
```

**Rules**:
- Use `@Transactional()` from `typeorm-transactional`
- Required for data consistency-critical operations

## Response Format

### Success Response
```typescript
// Single item
return { data: resource }

// List
return {
  data: results,
  total
}

// Empty response (delete, update, etc.)
return {}
```

**Rules**:
- All success responses handled by `ResponseInterceptor`
- Exclude specific endpoints with `@IgnoreResponseInterceptor()`

## Security

### Authentication and Authorization
- All APIs protected with `AuthGuard`
- Use `@HasPermission()` for permission-based access control
- JWT token-based authentication

### Data Validation
- All inputs validated through DTOs
- Use `ValidationPipe` (whitelist: true)

## Performance Optimization

### Query Optimization
- Select only needed columns
- Use indexes
- Prevent N+1 problems (be careful with relations)

### Caching
- Can use `@nestjs/cache-manager`
- Redis caching supported

## Testing

### Test Files
- Format: `*.spec.ts`
- Use Jest
- E2E tests in `test/` directory

## Message Processing

### Queue Usage
- All message processing done asynchronously through Queue
- Use `@nestjs/bullmq`
- Queue modules defined in `modules/queue/`

```typescript
// Using Queue in Service
await this.messageService.slack({
  type: 'chbx_point',
  id: uuidv4(),
  payload: { text: '...' }
})
```

## Key Libraries

- **date-fns**: Date handling
- **typeorm**: ORM
- **nestjs**: Framework
- **class-validator**: DTO validation
- **class-transformer**: DTO transformation

## Authorization Management

### Auth Guard
- Handled with decorator in `auth.guard.ts`
- Use `@UseGuards(AuthGuard)`
- Check permissions with `@HasPermission(PO_PERMISSION_CODES.XXX)`

```typescript
@Controller('/resources')
@UseGuards(AuthGuard)
export class ResourceController {
  @Get('/')
  @HasPermission(PO_PERMISSION_CODES.RESOURCE_READ)
  async list() {
    // ...
  }
}
```

## REST API Focus

- This project's main function is providing REST API
- All endpoints follow RESTful principles
- Response format: `{ data, total }` (for lists)

## Notes

1. **Never hardcode**: Use ConfigModule for configuration values
2. **Error handling**: Handle all errors with CustomHttpException, avoid unnecessary try-catch
3. **Logging**: Filter sensitive information
4. **Transactions**: Required for data consistency-critical operations
5. **Type safety**: Minimize `any` type usage
6. **Code reuse**: Separate common logic into common module
7. **Method access modifiers**: Place public at top, private at bottom
8. **Entity methods**: Define data transformation/calculation logic in Entity
9. **Repository**: Define only DB-related custom logic in Repository
