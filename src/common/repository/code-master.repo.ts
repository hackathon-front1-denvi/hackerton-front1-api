import { CodeMaster } from '@/common/entity/code-master.entity'
import { CustomRepository } from '@/common/entity/custom-repository'
import { Repository } from 'typeorm'

@CustomRepository(CodeMaster)
export class CodeMasterRepository extends Repository<CodeMaster> {}
