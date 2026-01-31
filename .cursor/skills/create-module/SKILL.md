---
name: create-module
description: Follow this structure when creating a new NestJS module
disable-model-invocation: true
---
# Create New Module

Follow this structure when creating a new NestJS module:

## Module Structure

```
src/modules/{module-name}/
├── {module-name}.controller.ts
├── {module-name}.service.ts
├── {module-name}.module.ts
└── dto/
    ├── {module-name}.create.dto.ts
    ├── {module-name}.update.dto.ts
    └── {module-name}.dto.ts
```

## 1. Create Controller

```typescript
import { PO_PERMISSION_CODES } from '@/common/entity/po-permission.entity'
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards
} from '@nestjs/common'
import { AuthGuard, HasPermission } from '../auth/auth.guard'
import { {Module}Service } from './{module}.service'
import { Create{Module}ReqDto } from './dto/{module}.create.dto'
import { Update{Module}ReqDto } from './dto/{module}.update.dto'
import { {Module}ListReqDto } from './dto/{module}.dto'

@Controller('/{resources}')
@UseGuards(AuthGuard)
export class {Module}Controller {
  constructor(private readonly {module}Service: {Module}Service) {}

  @Get('/')
  @HasPermission(PO_PERMISSION_CODES.{MODULE}_READ)
  async list(@Query() query: {Module}ListReqDto) {
    const { results, total } = await this.{module}Service.get{Module}s(query)
    return {
      data: results,
      total
    }
  }

  @Get('/:id')
  @HasPermission(PO_PERMISSION_CODES.{MODULE}_READ)
  async getOne(@Param('id', ParseIntPipe) id: number) {
    const {module} = await this.{module}Service.get{Module}(id)
    return {
      data: {module}
    }
  }

  @Post('/')
  @HasPermission(PO_PERMISSION_CODES.{MODULE}_CREATE)
  async create(@Body() body: Create{Module}ReqDto) {
    await this.{module}Service.create{Module}(body)
    return {}
  }

  @Put('/:id')
  @HasPermission(PO_PERMISSION_CODES.{MODULE}_UPDATE)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Update{Module}ReqDto
  ) {
    await this.{module}Service.update{Module}(id, body)
    return {}
  }

  @Delete('/:id')
  @HasPermission(PO_PERMISSION_CODES.{MODULE}_DELETE)
  async delete(@Param('id', ParseIntPipe) id: number) {
    await this.{module}Service.delete{Module}(id)
    return {}
  }
}
```

## 2. Create Service

```typescript
import { {Module}Repository } from '@/common/repository/{module}.repo'
import { CustomHttpException } from '@/common/response/custom-http-exception'
import { ErrorCode } from '@/common/response/error-definitions'
import { Injectable } from '@nestjs/common'
import { Transactional } from 'typeorm-transactional'
import { Create{Module}ReqDto } from './dto/{module}.create.dto'
import { Update{Module}ReqDto } from './dto/{module}.update.dto'
import { {Module}ListReqDto } from './dto/{module}.dto'

@Injectable()
export class {Module}Service {
  constructor(
    private readonly {module}Repository: {Module}Repository
  ) {}

  async get{Module}s(query: {Module}ListReqDto) {
    // List query logic
    const results = await this.{module}Repository.find({
      skip: (query.current - 1) * query.pageSize,
      take: query.pageSize,
      order: query.toOrder() ?? { created_at: 'DESC' }
    })
    const total = await this.{module}Repository.count()
    return { results, total }
  }

  async get{Module}(id: number) {
    const {module} = await this.{module}Repository.findOne({ where: { id } })
    if (!{module}) {
      throw new CustomHttpException(ErrorCode.ENTITY_NOT_FOUND)
    }
    return {module}
  }

  @Transactional()
  async create{Module}(dto: Create{Module}ReqDto) {
    const {module} = this.{module}Repository.create(dto)
    return this.{module}Repository.save({module})
  }

  @Transactional()
  async update{Module}(id: number, dto: Update{Module}ReqDto) {
    await this.get{Module}(id) // Check existence
    await this.{module}Repository.update({ id }, dto)
  }

  @Transactional()
  async delete{Module}(id: number) {
    await this.get{Module}(id) // Check existence
    await this.{module}Repository.delete({ id })
  }
}
```

## 3. Create Module

```typescript
import { {Module}Repository } from '@/common/repository/{module}.repo'
import { Module } from '@nestjs/common'
import { {Module}Controller } from './{module}.controller'
import { {Module}Service } from './{module}.service'

@Module({
  controllers: [{Module}Controller],
  providers: [{Module}Service, {Module}Repository],
  exports: [{Module}Service]
})
export class {Module}Module {}
```

## 4. Create DTOs

### Create DTO
```typescript
import { IsNotEmpty, IsString, IsNumber, Min } from 'class-validator'

export class Create{Module}ReqDto {
  @IsNotEmpty()
  @IsString()
  name: string

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  amount: number
}
```

### Update DTO
```typescript
import { IsOptional, IsString, IsNumber, Min } from 'class-validator'

export class Update{Module}ReqDto {
  @IsOptional()
  @IsString()
  name?: string

  @IsOptional()
  @IsNumber()
  @Min(0)
  amount?: number
}
```

### List DTO
```typescript
import { BaseListReqDto } from '@/common/dto/list.dto'
import { IsOptional, IsString } from 'class-validator'

export class {Module}ListReqDto extends BaseListReqDto {
  @IsOptional()
  @IsString()
  status?: string
}
```

## 5. Register in AppModule

Add new module to `imports` array in `src/app.module.ts`:

```typescript
import { {Module}Module } from './modules/{module}/{module}.module'

@Module({
  imports: [
    // ... existing modules
    {Module}Module
  ]
})
export class AppModule {}
```

## Checklist

- [ ] Controller, Service, Module files created
- [ ] DTO files created
- [ ] Repository created (if needed)
- [ ] Entity created (if needed)
- [ ] Module registered in AppModule
- [ ] Permission codes added (if needed)
- [ ] Test code written
