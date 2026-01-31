import { Column, Entity, OneToMany } from 'typeorm'
import { BaseEntity } from './base.entity'
import { CodeDetail } from './code-detail.entity'

export enum MASTER_CODES {
  REFERRAL_BONUS = 'REFERRAL_BONUS',
  SIGNUP_BONUS = 'SIGNUP_BONUS',
}

@Entity('code_masters')
export class CodeMaster extends BaseEntity {
  @Column({ type: 'varchar', length: 50, name: 'master_code', unique: true })
  masterCode: MASTER_CODES

  @Column({ type: 'varchar', length: 255, name: 'name' })
  name: string

  @Column({ type: 'varchar', length: 255, name: 'memo' })
  memo: string

  @OneToMany(() => CodeDetail, codeDetail => codeDetail.codeMaster)
  codeDetails?: CodeDetail[]
}
