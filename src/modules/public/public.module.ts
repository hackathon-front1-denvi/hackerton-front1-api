import { Module } from '@nestjs/common'
import { CodeModule } from '../code/code.module'

@Module({
  imports: [CodeModule],
  controllers: [],
})
export class PublicModule {}
