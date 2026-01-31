import { Repository } from 'typeorm'
import { CodeDetail } from '../entity/code-detail.entity'
import { CustomRepository } from '../entity/custom-repository'

@CustomRepository(CodeDetail)
export class CodeDetailRepository extends Repository<CodeDetail> {}
