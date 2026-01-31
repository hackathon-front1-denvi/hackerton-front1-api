import { Column, Entity, JoinColumn, ManyToOne, Unique } from 'typeorm'
import { BaseEntity } from './base.entity'
import { CodeMaster } from './code-master.entity'

/**
 * 레퍼럴 보상 포인트 정보 JSON 타입
 */
export interface ReferralBonusInfoJson {
  point: number
}

/**
 * 가입 축하 보너스 포인트 정보 JSON 타입
 */
export interface SignupBonusInfoJson {
  point: number
}

/**
 * CodeDetail의 codeDetailInfoJson 타입 정의
 * 마스터 코드별로 다른 인터페이스를 사용할 수 있음
 */
export type CodeDetailInfoJson = ReferralBonusInfoJson | SignupBonusInfoJson

@Unique(['codeMasterId', 'detailCode'])
@Entity('code_details')
export class CodeDetail extends BaseEntity {
  @Column({ type: 'bigint', name: 'code_master_id' })
  codeMasterId: number

  @Column({ type: 'varchar', length: 50, name: 'detail_code' })
  detailCode: string

  @Column({ type: 'varchar', length: 255, name: 'name' })
  name: string

  @Column({ type: 'varchar', length: 255, name: 'memo', nullable: true })
  memo: string

  @Column({ type: 'int', name: 'sort', default: 0 })
  sort: number

  @Column({ type: 'json', name: 'code_detail_info_json' })
  codeDetailInfoJson: CodeDetailInfoJson

  @ManyToOne(() => CodeMaster, codeMaster => codeMaster.codeDetails)
  @JoinColumn({ name: 'code_master_id' })
  codeMaster?: CodeMaster
}
