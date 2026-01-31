import { Column, Entity } from 'typeorm'
import { BaseEntity } from './base.entity'

@Entity('users')
export class User extends BaseEntity {
  @Column({ type: 'varchar', length: 50, nullable: true })
  name: string | null

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string | null

  @Column({ type: 'varchar', length: 50, unique: true })
  nickname: string

  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string | null

  @Column({ type: 'varchar', length: 255, nullable: true })
  password: string | null

  @Column({ type: 'boolean', default: false, name: 'email_verified' })
  emailVerified: boolean

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'email_verification_token' })
  emailVerificationToken: string | null

  @Column({ type: 'datetime', nullable: true, name: 'email_verification_expires_at' })
  emailVerificationExpiresAt: Date | null

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'password_reset_token' })
  passwordResetToken: string | null

  @Column({ type: 'datetime', nullable: true, name: 'password_reset_expires_at' })
  passwordResetExpiresAt: Date | null

  @Column({ type: 'varchar', length: 10, nullable: true })
  gender: string | null

  @Column({ type: 'date', nullable: true })
  birthday: Date | null
}
