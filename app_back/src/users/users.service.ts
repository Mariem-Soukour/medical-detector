import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Role, NotificationType, Gender } from '@prisma/client';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService,
  ) {}

  async createUser(dto: CreateUserDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existingUser) {
      throw new BadRequestException('Email already exists');
    }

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
            origin: dto.origin,
            maritalStatus: dto.maritalStatus,
            occupation: dto.occupation,
            activity: dto.activity,
            alcohol: dto.alcohol,
            smoker: dto.smoker,
          },
        },
      },
    });

    if (dto.role === Role.PATIENT) {
      await this.prisma.patient.create({ data: { userId: user.id } });
    } else if (dto.role === Role.DOCTOR) {
      if (!dto.licenseNumber) {
        throw new BadRequestException('licenseNumber is required for doctor');
      }
      await this.prisma.doctor.create({
        data: {
          userId: user.id,
          specialty: dto.specialty || '',
          licenseNumber: dto.licenseNumber,
        },
      });
    } else if (dto.role === Role.SECRETARY) {
      if (!dto.doctorId) {
        throw new BadRequestException('doctorId is required for secretary');
      }
      if (!dto.clinicCode) {
        throw new BadRequestException('clinicCode is required for secretary');
      }
      const doctor = await this.prisma.doctor.findUnique({ where: { id: dto.doctorId } });
      if (!doctor) {
        throw new NotFoundException('Doctor not found');
      }
      await this.prisma.secretary.create({
        data: {
          userId: user.id,
          doctorId: dto.doctorId,
          clinicCode: dto.clinicCode,
        },
      });
    }

    await this.notificationsService.create({
      userId: user.id,
      type: NotificationType.IN_APP,
      title: 'Bienvenue sur Medical AI Platform',
      content: `Bienvenue ${dto.firstName} ! Votre compte ${dto.role} a été créé avec succès.`,
    });

    return {
      message: 'User created successfully',
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: dto.firstName,
        lastName: dto.lastName,
      },
    };
  }

  async getUserProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });
    if (!user) throw new NotFoundException('User not found');

    let roleInfo: any = null;

    if (user.role === Role.PATIENT) {
      const patient = await this.prisma.patient.findUnique({
        where: { userId: user.id },
        include: { doctor: { include: { user: { include: { profile: true } } } } },
      });
      roleInfo = {
        patientId: patient?.id,
        doctorId: patient?.doctorId,
        doctorUserId: patient?.doctor?.userId ?? null,
        doctorName: patient?.doctor?.user.profile
          ? `${patient.doctor.user.profile.firstName} ${patient.doctor.user.profile.lastName}`
          : null,
      };
    } else if (user.role === Role.DOCTOR) {
      const doctor = await this.prisma.doctor.findUnique({
        where: { userId: user.id },
      });
      roleInfo = {
        doctorId: doctor?.id,
        specialty: doctor?.specialty,
      };
    } else if (user.role === Role.SECRETARY) {
      const secretary = await this.prisma.secretary.findUnique({
        where: { userId: user.id },
        include: { doctor: { include: { user: { include: { profile: true } } } } },
      });
      roleInfo = {
        secretaryId: secretary?.id,
        doctorId: secretary?.doctorId,
        doctorName: secretary?.doctor?.user.profile
          ? `${secretary.doctor.user.profile.firstName} ${secretary.doctor.user.profile.lastName}`
          : null,
      };
    }

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      profile: {
        firstName: user.profile?.firstName,
        lastName: user.profile?.lastName,
        phone: user.profile?.phone,
        dateOfBirth: user.profile?.dateOfBirth,
        address: user.profile?.address,
        gender: user.profile?.gender,
        origin: user.profile?.origin,
        maritalStatus: user.profile?.maritalStatus,
        occupation: user.profile?.occupation,
        activity: user.profile?.activity,
        alcohol: user.profile?.alcohol,
        smoker: user.profile?.smoker,
      },
      roleInfo,
    };
  }

  async updateUserProfile(userId: string, dto: UpdateUserDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });
    if (!user) throw new NotFoundException('User not found');

    if (dto.email && dto.email !== user.email) {
      await this.prisma.user.update({
        where: { id: userId },
        data: { email: dto.email },
      });
    }

    const profileData: any = {};
    if (dto.firstName !== undefined) profileData.firstName = dto.firstName;
    if (dto.lastName !== undefined) profileData.lastName = dto.lastName;
    if (dto.phone !== undefined) profileData.phone = dto.phone;
    if (dto.dateOfBirth !== undefined) profileData.dateOfBirth = new Date(dto.dateOfBirth);
    if (dto.address !== undefined) profileData.address = dto.address;
    if (dto.gender !== undefined) profileData.gender = dto.gender;
    if (dto.origin !== undefined) profileData.origin = dto.origin;
    if (dto.maritalStatus !== undefined) profileData.maritalStatus = dto.maritalStatus;
    if (dto.occupation !== undefined) profileData.occupation = dto.occupation;
    if (dto.activity !== undefined) profileData.activity = dto.activity;
    if (dto.alcohol !== undefined) profileData.alcohol = dto.alcohol;
    if (dto.smoker !== undefined) profileData.smoker = dto.smoker;

    if (Object.keys(profileData).length > 0) {
      await this.prisma.profile.update({
        where: { userId },
        data: profileData,
      });
    }

    return this.getUserProfile(userId);
  }

  getDashboardRedirect(role: string): string {
    switch (role) {
      case Role.PATIENT:
        return '/dashboard/patient';
      case Role.DOCTOR:
        return '/dashboard/doctor';
      case Role.SECRETARY:
        return '/dashboard/secretary';
      default:
        return '/';
    }
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: { profile: true },
    });
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });
  }
}