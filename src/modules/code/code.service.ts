import { ReferralBonusInfoJson, SignupBonusInfoJson } from '@/common/entity/code-detail.entity'
import { MASTER_CODES } from '@/common/entity/code-master.entity'
import { CodeDetailRepository } from '@/common/repository/code-detail.repo'
import { CodeMasterRepository } from '@/common/repository/code-master.repo'
import { Injectable } from '@nestjs/common'

@Injectable()
export class CodeService {
  constructor(
    private readonly codeMasterRepository: CodeMasterRepository,
    private readonly codeDetailRepository: CodeDetailRepository,
  ) {}

  async getDetailCodes(masterCode: MASTER_CODES) {
    return await this.codeDetailRepository
      .createQueryBuilder('cd')
      .innerJoin('cd.codeMaster', 'cm')
      .orderBy('cd.sort', 'DESC')
      .where('cm.masterCode = :masterCode', { masterCode })
      .getMany()
  }

  /**
   * 코드 테이블에서 레퍼럴 보상 포인트 조회
   * @param type 'invitee' (초대받은 사람) 또는 'inviter' (초대한 사람)
   * @returns 포인트 금액 (기본값: 0)
   */
  async getReferralBonusPoint(type: 'invitee' | 'inviter'): Promise<number> {
    const codeDetail = await this.codeDetailRepository
      .createQueryBuilder('cd')
      .innerJoin('cd.codeMaster', 'cm')
      .where('cm.masterCode = :masterCode', { masterCode: MASTER_CODES.REFERRAL_BONUS })
      .andWhere('cd.detailCode = :detailCode', { detailCode: type })
      .andWhere('cd.deletedAt IS NULL')
      .getOne()

    if (!codeDetail || !codeDetail.codeDetailInfoJson) {
      return 0
    }

    // code_detail_info_json을 레퍼럴 보상 포인트 타입으로 캐스팅
    const bonusInfo = codeDetail.codeDetailInfoJson as ReferralBonusInfoJson
    const point = bonusInfo.point

    return typeof point === 'number' && point > 0 ? point : 0
  }

  /**
   * 코드 테이블에서 가입 축하 보너스 포인트 조회
   * @returns 포인트 금액 (기본값: 0)
   */
  async getSignupBonusPoint(): Promise<number> {
    const codeDetail = await this.codeDetailRepository
      .createQueryBuilder('cd')
      .innerJoin('cd.codeMaster', 'cm')
      .where('cm.masterCode = :masterCode', { masterCode: MASTER_CODES.SIGNUP_BONUS })
      .andWhere('cd.deletedAt IS NULL')
      .getOne()

    if (!codeDetail || !codeDetail.codeDetailInfoJson) {
      return 0
    }

    const bonusInfo = codeDetail.codeDetailInfoJson as SignupBonusInfoJson
    const point = bonusInfo.point

    return typeof point === 'number' && point > 0 ? point : 0
  }
}
