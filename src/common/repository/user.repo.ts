import { CustomRepository } from '@/common/entity/custom-repository'
import { User } from '@/common/entity/user.entity'
import { Repository } from 'typeorm'

@CustomRepository(User)
export class UserRepository extends Repository<User> {}
