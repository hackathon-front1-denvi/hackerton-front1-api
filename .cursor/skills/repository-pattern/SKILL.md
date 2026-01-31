---
name: repository-pattern
description: Repository pattern and TypeORM usage rules
---
# Repository Pattern Rules

## Custom Repository Structure

### Basic Structure
```typescript
import { CustomRepository } from '@/common/entity/custom-repository'
import { Repository } from 'typeorm'
import { Resource } from '../entity/resource.entity'

@CustomRepository(Resource)
export class ResourceRepository extends Repository<Resource> {
  // Public methods (top of class)
  public async getResourcesByUserId(userId: number): Promise<Resource[]> {
    return this.find({ where: { user_id: userId } })
  }

  // Private methods (bottom of class)
  private buildQuery(userId: number) {
    return this.createQueryBuilder('r')
      .where('r.user_id = :userId', { userId })
  }
}
```

**Repository Usage Rules**:
- **Only DB-related custom logic** defined in Repository
- Entity data transformation/calculation logic defined in Entity
- Complex queries or aggregate functions defined in Repository

## Query Builder Usage

### Basic Query
```typescript
async getUserPoint(userId: number): Promise<number> {
  const result = await this.createQueryBuilder('r')
    .select('SUM(r.amount)', 'total')
    .where('r.user_id = :userId', { userId })
    .andWhere('r.status = :status', { status: 'active' })
    .getRawOne<{ total: string }>()
  return Number(result?.total ?? '0')
}
```

### Row-level Lock
```typescript
async getAvailableResourcesForUpdate(userId: number) {
  return await this.createQueryBuilder('r')
    .where('r.user_id = :userId', { userId })
    .andWhere('r.remaining_amount > 0')
    .orderBy('r.created_at', 'ASC')
    .setLock('pessimistic_write') // Row-level lock
    .getMany()
}
```

## Entity Definition

### BaseEntity Extension
```typescript
import { BaseEntity } from '@/common/entity/base.entity'
import { Column, Entity } from 'typeorm'

@Entity('resource')
export class Resource extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  name: string

  @Column({ type: 'int' })
  user_id: number

  @Column({ type: 'datetime', nullable: true })
  expired_at: Date | null
}
```

**BaseEntity Provided Fields**:
- `id`: number (Primary Key, Auto Increment)
- `pid`: string (Snowflake ID, Unique)
- `created_at`: Date
- `updated_at`: Date
- `deleted_at`: Date | null (Soft Delete)

## Query Patterns

### Find Pattern
```typescript
// Single lookup
async findOne(id: number): Promise<Resource | null> {
  return this.findOne({ where: { id } })
}

// Conditional lookup
async findByUserId(userId: number): Promise<Resource[]> {
  return this.find({ where: { user_id: userId } })
}

// Existence check
async exists(conditions: FindOptionsWhere<Resource>): Promise<boolean> {
  const count = await this.count({ where: conditions })
  return count > 0
}
```

### Create Pattern
```typescript
async createResource(data: Partial<Resource>): Promise<Resource> {
  const resource = this.create(data)
  return this.save(resource)
}
```

### Update Pattern
```typescript
async updateResource(id: number, data: Partial<Resource>): Promise<Resource> {
  await this.update({ id }, data)
  return this.findOne({ where: { id } }) as Promise<Resource>
}
```

### Delete Pattern
```typescript
// Hard Delete
async deleteResource(id: number): Promise<void> {
  await this.delete({ id })
}

// Soft Delete
async softDeleteResource(id: number): Promise<void> {
  await this.update({ id }, { deleted_at: new Date() })
}
```

## Transaction Handling

### Transactional Decorator
```typescript
import { Transactional } from 'typeorm-transactional'

@Transactional()
async transferPoints(fromUserId: number, toUserId: number, amount: number) {
  // Executed within transaction
  await this.deductPoints(fromUserId, amount)
  await this.addPoints(toUserId, amount)
}
```

## Notes

1. **Column names**: Always use `snake_case`
2. **Type conversion**: Convert query results to appropriate types
3. **Null handling**: Provide defaults with `??` or `||` operators
4. **Lock**: Use `setLock()` when concurrency issues exist
5. **Indexes**: Consider indexes for frequently queried columns
6. **N+1 problem**: Be careful with Relations

## Performance Optimization

### Select Only Needed Columns
```typescript
async getResourceSummary(id: number) {
  return this.createQueryBuilder('r')
    .select(['r.id', 'r.name', 'r.amount'])
    .where('r.id = :id', { id })
    .getOne()
}
```

### Pagination
```typescript
async getResources(page: number, pageSize: number) {
  return this.find({
    skip: (page - 1) * pageSize,
    take: pageSize,
    order: { created_at: 'DESC' }
  })
}
```
