import { CustomTypeOrmModule } from '@/common/entity/custom-repository'
import { AuthTokenRepository } from '@/common/repository/auth-token.repo'
import { UserRepository } from '@/common/repository/user.repo'
import { Module } from '@nestjs/common'
import { UserController } from './user.controller'
import { UserService } from './user.service'

@Module({
  imports: [CustomTypeOrmModule.forCustomRepository([UserRepository, AuthTokenRepository])],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
