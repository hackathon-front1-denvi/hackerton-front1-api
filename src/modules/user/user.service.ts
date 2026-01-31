import { AuthTokenRepository } from '@/common/repository/auth-token.repo'
import { UserRepository } from '@/common/repository/user.repo'
import { CustomHttpException } from '@/common/response/custom-http-exception'
import { ErrorCode } from '@/common/response/error-definitions'
import { Injectable } from '@nestjs/common'
import { Transactional } from 'typeorm-transactional'
import { UpdateNicknameReqDto, UpdateProfileReqDto } from './dto/user.dto'

@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly authTokenRepository: AuthTokenRepository,
  ) {}

  async getUser(id: number) {
    const user = await this.userRepository.findOne({
      where: { id },
    })
    if (user == null) {
      throw new CustomHttpException(ErrorCode.ENTITY_NOT_FOUND)
    }

    return {
      ...user,
    }
  }

  @Transactional()
  async withdrawUser(id: number) {
    const user = await this.userRepository.findOne({ where: { id } })
    if (user == null) {
      throw new CustomHttpException(ErrorCode.ENTITY_NOT_FOUND)
    }
    await this.userRepository.update(id, {
      nickname: `탈퇴회원#${id}`,
      deletedAt: new Date(),
    })
    await this.authTokenRepository.update({ userId: id }, { deletedAt: new Date() })
  }

  @Transactional()
  async updateUserNickname(id: number, body: UpdateNicknameReqDto) {
    const user = await this.userRepository.findOne({ where: { id } })
    if (user == null) {
      throw new CustomHttpException(ErrorCode.ENTITY_NOT_FOUND)
    }

    const exists = await this.userRepository.exists({
      where: {
        nickname: body.nickname,
      },
    })
    if (exists) {
      throw new CustomHttpException(ErrorCode.NICKNAME_ALREADY_EXISTS)
    }

    await this.userRepository.update(id, {
      nickname: body.nickname,
    })
  }

  @Transactional()
  async updateProfile(id: number, body: UpdateProfileReqDto) {
    const user = await this.userRepository.findOne({ where: { id } })
    if (user == null) {
      throw new CustomHttpException(ErrorCode.ENTITY_NOT_FOUND)
    }

    // 닉네임 중복 확인 (자신 제외)
    if (body.nickname !== user.nickname) {
      const nicknameExists = await this.userRepository.exists({
        where: {
          nickname: body.nickname,
        },
      })
      if (nicknameExists) {
        throw new CustomHttpException(ErrorCode.NICKNAME_ALREADY_EXISTS)
      }
    }

    // 이메일 변경 시도 시 검증
    if (body.email && body.email !== user.email) {
      // 이메일로 가입한 경우 (비밀번호가 있는 경우) 이메일 변경 불가
      if (user.password != null) {
        throw new CustomHttpException(ErrorCode.EMAIL_CHANGE_NOT_ALLOWED)
      }

      // 이메일 중복 확인
      const emailExists = await this.userRepository.exists({
        where: {
          email: body.email,
        },
      })
      if (emailExists) {
        throw new CustomHttpException(ErrorCode.EMAIL_ALREADY_EXISTS)
      }
    }

    // 프로필 업데이트
    await this.userRepository.update(id, {
      nickname: body.nickname,
      name: body.name ?? user.name,
      email: body.email ?? user.email,
      phone: body.phone ?? user.phone,
    })

    return await this.getUser(id)
  }
}
