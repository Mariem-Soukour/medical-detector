import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVisitDto } from './dto/create-visit.dto';
import { UpdateVisitDto } from './dto/update-visit.dto';
import { Role, NotificationType } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class VisitsService {
  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService,
  ) {}

  async create(dto: CreateVisitDto, userId: string, userRole: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { id: dto.patientId },
      include: { user: { include: { profile: true } } },
    });
    if (!patient) throw new NotFoundException('Patient not found');

    const doctor = await this.prisma.doctor.findUnique({
      where: { id: dto.doctorId },
      include: { user: { include: { profile: true } } },
    });
    if (!doctor) throw new NotFoundException('Doctor not found');

    if (dto.appointmentId) {
      const appointment = await this.prisma.appointment.findUnique({
        where: { id: dto.appointmentId },
      });
      if (!appointment) throw new NotFoundException('Appointment not found');
      if (appointment.patientId !== dto.patientId || appointment.doctorId !== dto.doctorId) {
        throw new BadRequestException('Appointment does not match patient/doctor');
      }
    }

    const visit = await this.prisma.visit.create({
      data: {
        patientId: dto.patientId,
        doctorId: dto.doctorId,
        date: new Date(dto.date),
        diagnosis: dto.diagnosis,
        treatment: dto.treatment,
        notes: dto.notes,
        appointmentId: dto.appointmentId,
      },
      include: {
        patient: { include: { user: { include: { profile: true } } } },
        doctor: { include: { user: { include: { profile: true } } } },
      },
    });

    await this.notificationsService.create({
      userId: patient.userId,
      type: NotificationType.IN_APP,
      title: 'Nouvelle visite médicale',
      content: `Une visite a été enregistrée le ${visit.date.toLocaleString()}.`,
    });

    if (doctor.userId !== userId) {
      await this.notificationsService.create({
        userId: doctor.userId,
        type: NotificationType.IN_APP,
        title: 'Visite enregistrée',
        content: `Visite pour ${patient.user.profile?.firstName} ${patient.user.profile?.lastName} enregistrée.`,
      });
    }

    return visit;
  }

  async findAllForUser(userId: string, userRole: string) {
    if (userRole === Role.PATIENT) {
      const patient = await this.prisma.patient.findUnique({ where: { userId } });
      if (!patient) throw new NotFoundException('Patient not found');
      return this.prisma.visit.findMany({
        where: { patientId: patient.id },
        include: {
          patient: { include: { user: { include: { profile: true } } } },
          doctor: { include: { user: { include: { profile: true } } } },
        },
        orderBy: { date: 'desc' },
      });
    } else if (userRole === Role.DOCTOR) {
      const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
      if (!doctor) throw new NotFoundException('Doctor not found');
      return this.prisma.visit.findMany({
        where: { doctorId: doctor.id },
        include: {
          patient: { include: { user: { include: { profile: true } } } },
          doctor: { include: { user: { include: { profile: true } } } },
        },
        orderBy: { date: 'desc' },
      });
    } else if (userRole === Role.SECRETARY) {
      return this.prisma.visit.findMany({
        include: {
          patient: { include: { user: { include: { profile: true } } } },
          doctor: { include: { user: { include: { profile: true } } } },
        },
        orderBy: { date: 'desc' },
      });
    }
    throw new ForbiddenException('Access denied');
  }

  async findOne(id: string, userId: string, userRole: string) {
    const visit = await this.prisma.visit.findUnique({
      where: { id },
      include: {
        patient: { include: { user: { include: { profile: true } } } },
        doctor: { include: { user: { include: { profile: true } } } },
      },
    });
    if (!visit) throw new NotFoundException('Visit not found');

    if (userRole === Role.PATIENT) {
      const patient = await this.prisma.patient.findUnique({ where: { userId } });
      if (!patient || visit.patientId !== patient.id) {
        throw new ForbiddenException('Access denied');
      }
    } else if (userRole === Role.DOCTOR) {
      const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
      if (!doctor || visit.doctorId !== doctor.id) {
        throw new ForbiddenException('Access denied');
      }
    }
    return visit;
  }

  async update(id: string, dto: UpdateVisitDto, userId: string, userRole: string) {
    const visit = await this.findOne(id, userId, userRole);
    if (userRole !== Role.DOCTOR) {
      throw new ForbiddenException('Only doctors can update visits');
    }

    const updateData: any = {};
    if (dto.diagnosis !== undefined) updateData.diagnosis = dto.diagnosis;
    if (dto.treatment !== undefined) updateData.treatment = dto.treatment;
    if (dto.notes !== undefined) updateData.notes = dto.notes;
    if (dto.date !== undefined) updateData.date = new Date(dto.date);

    const updated = await this.prisma.visit.update({
      where: { id },
      data: updateData,
      include: {
        patient: { include: { user: { include: { profile: true } } } },
        doctor: { include: { user: { include: { profile: true } } } },
      },
    });

    await this.notificationsService.create({
      userId: updated.patient.userId,
      type: NotificationType.IN_APP,
      title: 'Visite modifiée',
      content: `Les informations de votre visite du ${updated.date.toLocaleString()} ont été mises à jour.`,
    });

    return updated;
  }

  async remove(id: string, userId: string, userRole: string) {
    if (userRole !== Role.SECRETARY) {
      throw new ForbiddenException('Only secretaries can delete visits');
    }
    const visit = await this.findOne(id, userId, userRole);
    await this.prisma.visit.delete({ where: { id } });

    await this.notificationsService.create({
      userId: visit.patient.userId,
      type: NotificationType.IN_APP,
      title: 'Visite supprimée',
      content: `Votre visite du ${visit.date.toLocaleString()} a été supprimée.`,
    });

    await this.notificationsService.create({
      userId: visit.doctor.userId,
      type: NotificationType.IN_APP,
      title: 'Visite supprimée',
      content: `La visite du ${visit.date.toLocaleString()} pour ${visit.patient.user.profile?.firstName} ${visit.patient.user.profile?.lastName} a été supprimée.`,
    });

    return { message: 'Visit deleted successfully' };
  }
}