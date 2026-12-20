import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentStatusDto } from './dto/update-appointment-status.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { Role, AppointmentStatus, NotificationType } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';
import { isValidAppointmentDate } from '../utils/holidays';

@Injectable()
export class AppointmentsService {
  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService,
  ) {}

  private async checkAvailability(doctorId: string, date: Date, excludeAppointmentId?: string): Promise<boolean> {
    const hourValidation = isValidAppointmentDate(date);
    if (!hourValidation.valid) return false;

    const start = new Date(date);
    const end = new Date(start.getTime() + 30 * 60000);
    const conflictingAppointment = await this.prisma.appointment.findFirst({
      where: {
        doctorId,
        status: { not: AppointmentStatus.CANCELLED },
        AND: [{ date: { lt: end } }, { date: { gt: new Date(start.getTime() - 30 * 60000) } }],
        NOT: excludeAppointmentId ? { id: excludeAppointmentId } : {},
      },
    });
    return !conflictingAppointment;
  }

  async getAvailableSlots(doctorId: string, requestedDate: Date): Promise<string[]> {
    const suggestions: string[] = [];
    const startOfDay = new Date(requestedDate);
    startOfDay.setHours(8, 0, 0, 0);
    const endOfDay = new Date(requestedDate);
    endOfDay.setHours(18, 0, 0, 0);
    
    for (let slot = startOfDay; slot < endOfDay; slot.setMinutes(slot.getMinutes() + 30)) {
      const slotDate = new Date(slot);
      const isAvailable = await this.checkAvailability(doctorId, slotDate);
      if (isAvailable && slotDate > new Date()) {
        suggestions.push(slotDate.toISOString());
        if (suggestions.length >= 5) break;
      }
    }
    return suggestions;
  }

  async create(dto: CreateAppointmentDto, userId: string, userRole: string) {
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

    if (userRole === Role.PATIENT) {
      const userPatient = await this.prisma.patient.findUnique({ where: { userId } });
      if (!userPatient || userPatient.id !== dto.patientId) {
        throw new ForbiddenException('You can only create appointments for yourself');
      }
    }

    const appointmentDate = new Date(dto.date);
    const hourValidation = isValidAppointmentDate(appointmentDate);
    if (!hourValidation.valid) {
      throw new BadRequestException(hourValidation.message);
    }

    const isAvailable = await this.checkAvailability(dto.doctorId, appointmentDate);
    if (!isAvailable) {
      const suggestions = await this.getAvailableSlots(dto.doctorId, appointmentDate);
      throw new BadRequestException({ message: 'Doctor is not available at this time', suggestions });
    }

    const appointment = await this.prisma.appointment.create({
      data: {
        date: appointmentDate,
        reason: dto.reason,
        patientId: dto.patientId,
        doctorId: dto.doctorId,
        status: AppointmentStatus.PENDING,
      },
      include: {
        patient: { include: { user: { include: { profile: true } } } },
        doctor: { include: { user: { include: { profile: true } } } },
      },
    });

    await this.notificationsService.create({
      userId: patient.userId,
      type: NotificationType.IN_APP,
      title: 'Nouveau rendez-vous',
      content: `Votre rendez-vous avec le Dr. ${doctor.user.profile?.lastName} est prévu le ${appointment.date.toLocaleString()}`,
    });

    await this.notificationsService.create({
      userId: doctor.userId,
      type: NotificationType.IN_APP,
      title: 'Nouveau rendez-vous',
      content: `Un rendez-vous avec ${patient.user.profile?.firstName} ${patient.user.profile?.lastName} a été programmé le ${appointment.date.toLocaleString()}`,
    });

    const secretaries = await this.prisma.secretary.findMany({ include: { user: true } });
    for (const sec of secretaries) {
      await this.notificationsService.create({
        userId: sec.userId,
        type: NotificationType.IN_APP,
        title: 'Nouveau rendez-vous',
        content: `Un nouveau rendez-vous a été programmé pour ${patient.user.profile?.firstName} ${patient.user.profile?.lastName} avec Dr. ${doctor.user.profile?.lastName} le ${appointment.date.toLocaleString()}.`,
      });
    }

    return appointment;
  }

  async findAllForUser(userId: string, userRole: string) {
    if (userRole === Role.PATIENT) {
      const patient = await this.prisma.patient.findUnique({ where: { userId } });
      if (!patient) throw new NotFoundException('Patient not found');
      return this.prisma.appointment.findMany({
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
      return this.prisma.appointment.findMany({
        where: { doctorId: doctor.id },
        include: {
          patient: { include: { user: { include: { profile: true } } } },
          doctor: { include: { user: { include: { profile: true } } } },
        },
        orderBy: { date: 'desc' },
      });
    } else if (userRole === Role.SECRETARY) {
      return this.prisma.appointment.findMany({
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
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
      include: {
        patient: { include: { user: { include: { profile: true } } } },
        doctor: { include: { user: { include: { profile: true } } } },
      },
    });
    if (!appointment) throw new NotFoundException('Appointment not found');

    if (userRole === Role.PATIENT) {
      const patient = await this.prisma.patient.findUnique({ where: { userId } });
      if (!patient || appointment.patientId !== patient.id) throw new ForbiddenException('Access denied');
    } else if (userRole === Role.DOCTOR) {
      const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
      if (!doctor || appointment.doctorId !== doctor.id) throw new ForbiddenException('Access denied');
    }
    return appointment;
  }

  async updateAppointment(id: string, dto: UpdateAppointmentDto, userId: string, userRole: string) {
    const appointment = await this.findOne(id, userId, userRole);
    
    const now = new Date();
    const appointmentDate = new Date(appointment.date);
    if (appointmentDate < now) {
      throw new BadRequestException('Impossible de modifier un rendez-vous passé.');
    }
    
    if (appointment.status === AppointmentStatus.CANCELLED) {
      throw new BadRequestException('Impossible de modifier un rendez-vous annulé.');
    }
    if (appointment.status === AppointmentStatus.COMPLETED) {
      throw new BadRequestException('Impossible de modifier un rendez-vous terminé.');
    }
    
    let newDate = appointment.date;
    if (dto.date) {
      newDate = new Date(dto.date);
      const hourValidation = isValidAppointmentDate(newDate);
      if (!hourValidation.valid) {
        throw new BadRequestException(hourValidation.message);
      }
      
      const isAvailable = await this.checkAvailability(appointment.doctorId, newDate, appointment.id);
      if (!isAvailable) {
        const suggestions = await this.getAvailableSlots(appointment.doctorId, newDate);
        throw new BadRequestException({ message: 'Ce créneau n\'est pas disponible', suggestions });
      }
    }
    
    const updated = await this.prisma.appointment.update({
      where: { id },
      data: {
        date: newDate,
        reason: dto.reason !== undefined ? dto.reason : appointment.reason,
        status: AppointmentStatus.PENDING,
      },
      include: {
        patient: { include: { user: { include: { profile: true } } } },
        doctor: { include: { user: { include: { profile: true } } } },
      },
    });
    
    await this.notificationsService.create({
      userId: updated.patient.userId,
      type: NotificationType.IN_APP,
      title: 'Modification de rendez-vous',
      content: `Votre rendez-vous du ${newDate.toLocaleString()} a été modifié et est en attente de confirmation.`,
    });
    
    await this.notificationsService.create({
      userId: updated.doctor.userId,
      type: NotificationType.IN_APP,
      title: 'Modification de rendez-vous',
      content: `${updated.patient.user.profile?.firstName} ${updated.patient.user.profile?.lastName} a modifié son rendez-vous du ${newDate.toLocaleString()}. En attente de confirmation.`,
    });
    
    return updated;
  }

  async updateStatus(id: string, dto: UpdateAppointmentStatusDto, userId: string, userRole: string) {
    const appointment = await this.findOne(id, userId, userRole);
    
    if (userRole === Role.PATIENT && dto.status !== AppointmentStatus.CANCELLED) {
      throw new ForbiddenException('Patients can only cancel appointments');
    }

    if (dto.status === AppointmentStatus.CANCELLED) {
      const now = new Date();
      const appointmentDate = new Date(appointment.date);
      if (appointmentDate < now) {
        throw new BadRequestException('Impossible d\'annuler un rendez-vous passé.');
      }
      if (appointment.status === AppointmentStatus.COMPLETED) {
        throw new BadRequestException('Impossible d\'annuler un rendez-vous terminé.');
      }
    }

    if (dto.status === AppointmentStatus.CONFIRMED && appointment.status !== AppointmentStatus.CONFIRMED) {
      const now = new Date();
      const appointmentDate = new Date(appointment.date);
      if (appointmentDate < now) {
        throw new BadRequestException('Impossible de confirmer un rendez-vous passé.');
      }
      const isAvailable = await this.checkAvailability(appointment.doctorId, appointment.date, appointment.id);
      if (!isAvailable) throw new BadRequestException('Cannot confirm: doctor is not available at this time');
    }

    const updated = await this.prisma.appointment.update({
      where: { id },
      data: { status: dto.status },
      include: {
        patient: { include: { user: { include: { profile: true } } } },
        doctor: { include: { user: { include: { profile: true } } } },
      },
    });

    const statusMessages = {
      [AppointmentStatus.CONFIRMED]: 'a été confirmé',
      [AppointmentStatus.CANCELLED]: 'a été annulé',
      [AppointmentStatus.COMPLETED]: 'est terminé',
    };
    const message = statusMessages[dto.status] || 'a été modifié';
    
    await this.notificationsService.create({
      userId: updated.patient.userId,
      type: NotificationType.IN_APP,
      title: 'Mise à jour de rendez-vous',
      content: `Votre rendez-vous du ${updated.date.toLocaleString()} ${message}.`,
    });
    await this.notificationsService.create({
      userId: updated.doctor.userId,
      type: NotificationType.IN_APP,
      title: 'Mise à jour de rendez-vous',
      content: `Le rendez-vous avec ${updated.patient.user.profile?.firstName} ${updated.patient.user.profile?.lastName} du ${updated.date.toLocaleString()} ${message}.`,
    });
    return updated;
  }

  async cancel(id: string, userId: string, userRole: string) {
    return this.updateStatus(id, { status: AppointmentStatus.CANCELLED }, userId, userRole);
  }

  async remove(id: string, userId: string, userRole: string) {
    if (userRole !== Role.SECRETARY) throw new ForbiddenException('Only secretary can delete appointments');
    const appointment = await this.findOne(id, userId, userRole);
    await this.prisma.appointment.delete({ where: { id } });
    await this.notificationsService.create({
      userId: appointment.patient.userId,
      type: NotificationType.IN_APP,
      title: 'Rendez-vous supprimé',
      content: `Votre rendez-vous du ${appointment.date.toLocaleString()} a été supprimé par la secrétaire.`,
    });
    await this.notificationsService.create({
      userId: appointment.doctor.userId,
      type: NotificationType.IN_APP,
      title: 'Rendez-vous supprimé',
      content: `Le rendez-vous avec ${appointment.patient.user.profile?.firstName} ${appointment.patient.user.profile?.lastName} du ${appointment.date.toLocaleString()} a été supprimé.`,
    });
    return { message: 'Appointment deleted successfully' };
  }
}