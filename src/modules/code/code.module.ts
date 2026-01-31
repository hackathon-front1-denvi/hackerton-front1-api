import { CustomTypeOrmModule } from '@/common/entity/custom-repository'
import { CodeDetailRepository } from '@/common/repository/code-detail.repo'
import { CodeMasterRepository } from '@/common/repository/code-master.repo'
import { Module } from '@nestjs/common'
import { CodeService } from './code.service'

@Module({
  imports: [CustomTypeOrmModule.forCustomRepository([CodeMasterRepository, CodeDetailRepository])],
  controllers: [],
  providers: [CodeService],
  exports: [CodeService],
})
export class CodeModule {}
