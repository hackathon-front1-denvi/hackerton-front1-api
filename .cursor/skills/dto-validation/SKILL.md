---
name: dto-validation
description: DTO validation rules and patterns
---
# DTO Validation Rules

## DTO Structure

### Request DTO
```typescript
import { IsNotEmpty, IsString, IsNumber, IsOptional, Min } from 'class-validator'
import { Type } from 'class-transformer'

export class CreateResourceReqDto {
  @IsNotEmpty()
  @IsString()
  name: string

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  amount: number

  @IsOptional()
  @IsString()
  memo?: string
}
```

### Response DTO
```typescript
export class ResourceResDto {
  id: number
  pid: string
  name: string
  created_at: Date
}
```

## Validation Decorator Usage Rules

### Required Fields
- `@IsNotEmpty()`: Checks null, undefined, empty string
- Always use `@IsNotEmpty()` for required fields

### Type Validation
- `@IsString()`: String
- `@IsNumber()`: Number
- `@IsBoolean()`: Boolean
- `@IsArray()`: Array
- `@IsObject()`: Object
- `@IsEnum()`: Enum

### Number Validation
- `@Min(value)`: Minimum value
- `@Max(value)`: Maximum value
- `@Type(() => Number)`: Required for Query parameter conversion

### String Validation
- `@Length(min, max)`: Length limit
- `@MaxLength(value)`: Maximum length
- `@IsUrl()`: URL format
- `@IsEmail()`: Email format

### Optional Fields
- `@IsOptional()`: Used for optional fields
- Use with TypeScript `?`

### Custom Validation
```typescript
import { IsLessThanOrEqualTo } from '@/common/decotrator/validator.decorator'

@IsLessThanOrEqualTo('list_price')
claimable_point_amount: number
```

## List DTO Pattern

### BaseListReqDto Extension
```typescript
import { BaseListReqDto } from '@/common/dto/list.dto'

export class ResourceListReqDto extends BaseListReqDto {
  @IsOptional()
  @IsString()
  status?: string

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  category_id?: number
}
```

**BaseListReqDto Provided Fields**:
- `current`: Current page (default: 1)
- `pageSize`: Page size (default: 25, max: 100)
- `q`: Search term
- `sorter`: Sort conditions

## Transform Pattern

### Query Parameter Conversion
```typescript
@Type(() => Number)
@IsNumber()
@Min(1)
id: number
```

### Date Conversion
```typescript
@Type(() => Date)
@IsDate()
expired_at: Date
```

### Array Conversion
```typescript
@Transform(({ value }) => {
  if (typeof value !== 'string') return undefined
  return value.split(',').filter(Boolean)
})
@IsArray()
@IsString({ each: true })
tags?: string[]
```

## DTO File Naming Rules

- Create: `{module}.create.dto.ts`
- Update: `{module}.update.dto.ts`
- List: `{module}.dto.ts` (includes ListReqDto)
- Specific action: `{module}.{action}.dto.ts` (e.g., `account.charge.dto.ts`)

## Notes

1. **Query parameters**: Always use `@Type(() => Number)`
2. **Optional fields**: Use `@IsOptional()` together with TypeScript `?`
3. **Default values**: Can set default values in DTO class
4. **Validation order**: Type conversion → Type validation → Value validation
5. **Error messages**: Custom messages can be set with `class-validator` options
