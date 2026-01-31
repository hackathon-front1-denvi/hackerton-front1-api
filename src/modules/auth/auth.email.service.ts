import { ConfigService } from '@/common/config'
import { Injectable, OnModuleInit } from '@nestjs/common'
import * as fs from 'fs'
import * as Handlebars from 'handlebars'
import * as path from 'path'
import { Resend } from 'resend'

@Injectable()
export class AuthEmailService implements OnModuleInit {
  private resend: Resend
  private fromEmail: string
  private emailVerificationTemplate: HandlebarsTemplateDelegate
  private passwordResetTemplate: HandlebarsTemplateDelegate

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    const apiKey = (await this.configService.get('resendApiKey')) as string
    this.fromEmail = ((await this.configService.get('resendFromEmail')) as string) || 'noreply@yoursaju.com'
    this.resend = new Resend(apiKey)

    // 템플릿 로드
    this.loadTemplates()
  }

  private loadTemplates() {
    const templatesDir = path.join(__dirname, 'templates')

    // 이메일 인증 템플릿
    const emailVerificationPath = path.join(templatesDir, 'email-verification.hbs')
    const emailVerificationSource = fs.readFileSync(emailVerificationPath, 'utf-8')
    this.emailVerificationTemplate = Handlebars.compile(emailVerificationSource)

    // 비밀번호 재설정 템플릿
    const passwordResetPath = path.join(templatesDir, 'password-reset.hbs')
    const passwordResetSource = fs.readFileSync(passwordResetPath, 'utf-8')
    this.passwordResetTemplate = Handlebars.compile(passwordResetSource)
  }

  async sendEmailVerification(email: string, token: string, name?: string): Promise<void> {
    const frontendUrl = (await this.configService.get('frontendUrl')) as string
    const verificationUrl = `${frontendUrl}/auth/verify-email?token=${token}`

    const html = this.emailVerificationTemplate({
      name: name || '사용자',
      verificationUrl,
    })

    await this.resend.emails.send({
      from: this.fromEmail,
      to: email,
      subject: '이메일 인증을 완료해주세요',
      html,
    })
  }

  async sendPasswordReset(email: string, token: string, name?: string): Promise<void> {
    const frontendUrl = (await this.configService.get('frontendUrl')) as string
    const resetUrl = `${frontendUrl}/auth/reset-password?token=${token}`

    const html = this.passwordResetTemplate({
      name: name || '사용자',
      resetUrl,
    })

    await this.resend.emails.send({
      from: this.fromEmail,
      to: email,
      subject: '비밀번호 재설정',
      html,
    })
  }
}
