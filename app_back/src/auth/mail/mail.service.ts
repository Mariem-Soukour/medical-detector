import * as nodemailer from 'nodemailer';
import { Injectable } from '@nestjs/common';

@Injectable()
export class MailService {
  private transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  async sendResetPasswordEmail(to: string, token: string): Promise<void> {
    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
    await this.transporter.sendMail({
      from: '"MedicalAI" <no-reply@medicalai.com>',
      to,
      subject: 'Réinitialisation de votre mot de passe',
      html: `
        <h2>Demande de réinitialisation</h2>
        <p>Vous avez demandé à réinitialiser votre mot de passe.</p>
        <p>Cliquez sur le lien ci-dessous (valable 15 minutes) :</p>
        <a href="${resetLink}">${resetLink}</a>
        <p>Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.</p>
      `,
    });
  }
}