import { User } from '@/common/entity/user.entity'
import { AuthToken } from './auth-token.entity'
import { CodeDetail } from './code-detail.entity'
import { CodeMaster } from './code-master.entity'

export const entities = [User, AuthToken, CodeMaster, CodeDetail]
