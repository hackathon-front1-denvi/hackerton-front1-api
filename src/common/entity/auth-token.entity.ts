import { Column, Entity } from 'typeorm'
import { BaseEntity } from './base.entity'

@Entity('auth_tokens')
export class AuthToken extends BaseEntity {
  @Column({ type: 'bigint', nullable: false, name: 'user_id' })
  userId: number

  @Column({ type: 'varchar', length: 50, nullable: false, name: 'provider_type' })
  providerType: string

  @Column({ type: 'varchar', length: 255, nullable: false, name: 'provider_user_id' })
  providerUserId: string

  @Column({ type: 'json', nullable: false, name: 'provider_data_json' })
  providerDataJson: any

  @Column({ type: 'varchar', length: 255, nullable: false, name: 'refresh_token' })
  refreshToken: string

  @Column({ type: 'datetime', nullable: true, name: 'expired_at' })
  expiredAt: Date | null
}
