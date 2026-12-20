import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async generateVerificationCode(type: 'LICENSE' | 'CLINIC', expiresInDays = 30) {
    const code = this.generateRandomCode();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiresInDays);
    return this.prisma.verificationCode.create({
      data: { code, type, expiresAt },
    });
  }

  async getAllCodes() {
    return this.prisma.verificationCode.findMany();
  }

  async deleteCode(id: string) {
    return this.prisma.verificationCode.delete({ where: { id } });
  }

  async getAllDoctors() {
    return this.prisma.doctor.findMany({
      include: { user: { include: { profile: true } } },
    });
  }

  async getAllSecretaries() {
    return this.prisma.secretary.findMany({
      include: { user: { include: { profile: true } }, doctor: true },
    });
  }

  async getAllPatients() {
    return this.prisma.patient.findMany({
      include: { user: { include: { profile: true } } },
    });
  }

  async activatePatient(patientId: string) {
    return this.prisma.patient.update({
      where: { id: patientId },
      data: { isActive: true },
    });
  }

  async createAdmin(email: string, password: string, firstName: string, lastName: string) {
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new BadRequestException('Email already exists');
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        role: 'ADMIN',
        profile: { create: { firstName, lastName } },
      },
    });
    return user;
  }

  private generateRandomCode(length = 8): string {
    return Math.random().toString(36).substring(2, 2 + length).toUpperCase();
  }
async deleteDoctor(id: string) {
  const doctor = await this.prisma.doctor.findUnique({ where: { id }, include: { user: true } });
  if (!doctor) throw new NotFoundException('Doctor not found');
  await this.prisma.user.delete({ where: { id: doctor.userId } });
  return { message: 'Doctor deleted' };
}

async deleteSecretary(id: string) {
  const secretary = await this.prisma.secretary.findUnique({ where: { id }, include: { user: true } });
  if (!secretary) throw new NotFoundException('Secretary not found');
  await this.prisma.user.delete({ where: { id: secretary.userId } });
  return { message: 'Secretary deleted' };
}

async deletePatient(id: string) {
  const patient = await this.prisma.patient.findUnique({ where: { id }, include: { user: true } });
  if (!patient) throw new NotFoundException('Patient not found');
  await this.prisma.user.delete({ where: { id: patient.userId } });
  return { message: 'Patient deleted' };
}
}