import {
  BaseEntity as _BaseEntity,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'
import { v7 as uuidv7 } from 'uuid'

export class BaseEntity extends _BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number

  @Column({
    type: 'char',
    length: 36,
    unique: true,
  })
  pid: string = uuidv7()

  @CreateDateColumn({ type: 'datetime', name: 'created_at' })
  createdAt: Date

  @UpdateDateColumn({ type: 'datetime', name: 'updated_at' })
  updatedAt: Date

  @DeleteDateColumn({ type: 'datetime', name: 'deleted_at' })
  deletedAt: Date | null
}
