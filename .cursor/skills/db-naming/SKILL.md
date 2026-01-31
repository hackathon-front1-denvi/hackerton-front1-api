---
name: db-naming
description: Database naming conventions
---
# Database Naming Convention

## Overview
Defines consistent naming rules between database and TypeORM entities.

## Rules

### 1. DB Column Names: snake_case
- All database column names use **snake_case**.
- Examples: `created_at`, `updated_at`, `email_verified`, `product_type`

### 2. TypeORM Entity Properties: camelCase
- All property names in TypeORM entity classes use **camelCase**.
- Examples: `createdAt`, `updatedAt`, `emailVerified`, `productType`

### 3. Mapping Method
- When DB column name and entity property name differ, explicitly map using `name` option in `@Column` decorator.

### 4. Enum Type Handling
- **DB Column Type**: Use `varchar` (enum type prohibited)
- **TypeScript**: Maintain enum definitions for type safety
- **Reason**: Increases DB schema flexibility, reduces migration burden when adding/changing enum values

## Examples

### ✅ Correct Examples

```typescript
@Entity('users')
export class User extends BaseEntity {
  // Simple column (DB: name, Entity: name)
  @Column({ type: 'varchar', length: 50 })
  name: string

  // Mapping needed (DB: email_verified, Entity: emailVerified)
  @Column({ type: 'boolean', default: false, name: 'email_verified' })
  emailVerified: boolean

  // Mapping needed (DB: email_verification_token, Entity: emailVerificationToken)
  @Column({ type: 'varchar', length: 255, nullable: true, name: 'email_verification_token' })
  emailVerificationToken: string | null

  // Mapping needed (DB: password_reset_expires_at, Entity: passwordResetExpiresAt)
  @Column({ type: 'datetime', nullable: true, name: 'password_reset_expires_at' })
  passwordResetExpiresAt: Date | null

  // Enum types stored as varchar
  @Column({ type: 'varchar', length: 50, default: OrderStatus.PENDING })
  status: OrderStatus
}

// Enum definition (maintained for type safety)
export enum OrderStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}
```

### ❌ Incorrect Examples

```typescript
@Entity('users')
export class User extends BaseEntity {
  // ❌ Entity property is snake_case
  @Column({ type: 'boolean', default: false })
  email_verified: boolean

  // ❌ Entity property is snake_case
  @Column({ type: 'varchar', length: 255, nullable: true })
  email_verification_token: string | null

  // ❌ Using enum type in DB
  @Column({ type: 'enum', enum: OrderStatus })
  status: OrderStatus
}
```

## BaseEntity Standard

```typescript
export class BaseEntity extends _BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number

  @Column({ type: 'char', length: 36, unique: true, default: () => 'UUID()' })
  pid: string

  @CreateDateColumn({ type: 'datetime', name: 'created_at' })
  createdAt: Date

  @UpdateDateColumn({ type: 'datetime', name: 'updated_at' })
  updatedAt: Date

  @Column({ type: 'datetime', nullable: true, name: 'deleted_at' })
  deletedAt: Date | null
}
```

## Migration Notes

1. **When changing existing code**: When changing entity property names, always add `name` option to explicitly specify DB column name.
2. **When writing new entities**: Follow this rule from the start.
3. **No bulk changes**: Don't change all existing entities at once, refactor incrementally as needed.

## TypeORM Configuration

TypeORM can use naming strategy to automatically convert to snake_case, but explicit `name` option usage is recommended:

```typescript
// ormconfig.ts or datasource configuration
{
  // Option 1: Explicit mapping (recommended)
  // Explicitly use name option in @Column

  // Option 2: Naming strategy usage (optional)
  // namingStrategy: new SnakeNamingStrategy()
}
```

## Checklist

When writing or modifying new entities:

- [ ] Are entity property names camelCase?
- [ ] Are DB column names snake_case?
- [ ] Are columns with underscores explicitly mapped with `name` option?
- [ ] When extending BaseEntity, are createdAt, updatedAt, deletedAt used?
- [ ] Are enum type columns defined as varchar? (type: 'enum' prohibited)
