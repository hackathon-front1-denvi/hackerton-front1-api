import { Repository } from 'typeorm'
import { AuthToken } from '../entity/auth-token.entity'
import { CustomRepository } from '../entity/custom-repository'

@CustomRepository(AuthToken)
export class AuthTokenRepository extends Repository<AuthToken> {}
