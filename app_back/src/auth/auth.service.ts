import { Injectable, UnauthorizedException, BadRequestException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { SignUpDto } from './dto/signup.dto';
import { Role } from '@prisma/client';
import { MailService } from './mail/mail.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private mailService: MailService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });
    if (user && (await bcrypt.compare(password, user.password))) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async signUp(dto: SignUpDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existingUser) throw new UnauthorizedException('Email already exists');

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        password: hashedPassword,
        role: dto.role,
        profile: {
          create: {
            firstName: dto.firstName,
            lastName: dto.lastName,
            phone: dto.phone,
          },
        },
      },
    });

    if (dto.role === Role.PATIENT) {
      const patient = await this.prisma.patient.create({ data: { userId: user.id, isActive: false } });
      await this.prisma.medicalRecord.create({ data: { patientId: patient.id } });
    } 
    else if (dto.role === Role.DOCTOR) {
      if (!dto.licenseCode) throw new BadRequestException('License code required');
      const verification = await this.prisma.verificationCode.findFirst({
        where: { code: dto.licenseCode, type: 'LICENSE', isUsed: false, expiresAt: { gt: new Date() } },
      });
      if (!verification) throw new BadRequestException('Invalid or expired license code');
      await this.prisma.$transaction([
        this.prisma.doctor.create({
          data: {
            userId: user.id,
            specialty: dto.specialty,
            licenseNumber: dto.licenseCode,
          },
        }),
        this.prisma.verificationCode.update({
          where: { id: verification.id },
          data: { isUsed: true, assignedTo: user.id },
        }),
      ]);
    }
    else if (dto.role === Role.SECRETARY) {
      if (!dto.doctorId) throw new BadRequestException('doctorId required');
      if (!dto.clinicCode) throw new BadRequestException('Clinic code required');
      const doctor = await this.prisma.doctor.findUnique({ where: { id: dto.doctorId } });
      if (!doctor) throw new NotFoundException('Doctor not found');
      const verification = await this.prisma.verificationCode.findFirst({
        where: { code: dto.clinicCode, type: 'CLINIC', isUsed: false, expiresAt: { gt: new Date() } },
      });
      if (!verification) throw new BadRequestException('Invalid or expired clinic code');
      await this.prisma.$transaction([
        this.prisma.secretary.create({
          data: {
            userId: user.id,
            doctorId: dto.doctorId,
            clinicCode: dto.clinicCode,
          },
        }),
        this.prisma.verificationCode.update({
          where: { id: verification.id },
          data: { isUsed: true, assignedTo: user.id },
        }),
      ]);
    }
    else if (dto.role === Role.ADMIN) {
      const adminSecret = process.env.ADMIN_CREATION_SECRET || 'supersecret123';
      if (!dto.adminSecret || dto.adminSecret !== adminSecret) {
        throw new BadRequestException('Invalid admin creation secret');
      }
    }

    const redirect = this.getDashboardRedirect(dto.role);
    return {
      message: 'User created successfully',
      redirect,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: dto.firstName,
        lastName: dto.lastName,
      },
    };
  }

  async signIn(user: any) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    const redirect = this.getDashboardRedirect(user.role);
    return {
      access_token: this.jwtService.sign(payload),
      redirect,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.profile?.firstName,
        lastName: user.profile?.lastName,
      },
    };
  }

  private getDashboardRedirect(role: string): string {
    switch (role) {
      case Role.PATIENT: return '/patient';
      case Role.DOCTOR: return '/doctor';
      case Role.SECRETARY: return '/secretary';
      case Role.ADMIN: return '/admin';
      default: return '/';
    }
  }

  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) return { message: 'Si cet email existe, un lien a été envoyé.' };
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await this.prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });
    await this.prisma.passwordResetToken.create({ data: { token, userId: user.id, expiresAt } });
    await this.mailService.sendResetPasswordEmail(user.email, token);
    return { message: 'Email envoyé' };
  }

  async resetPassword(token: string, newPassword: string) {
    const resetToken = await this.prisma.passwordResetToken.findUnique({
      where: { token },
      include: { user: true },
    });
    if (!resetToken || resetToken.expiresAt < new Date()) throw new BadRequestException('Token invalide');
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({
      where: { id: resetToken.userId },
      data: { password: hashedPassword },
    });
    await this.prisma.passwordResetToken.delete({ where: { id: resetToken.id } });
    return { message: 'Mot de passe réinitialisé' };
  }
}