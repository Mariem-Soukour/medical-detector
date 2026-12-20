// src/tasks/tasks.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType, AppointmentStatus } from '@prisma/client';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_8AM)
  async handleTreatmentReminders() {
    this.logger.log('Envoi des rappels de traitement...');
    const today = new Date();
    const treatments = await this.prisma.treatment.findMany({
      where: {
        startDate: { lte: today },
        OR: [{ endDate: null }, { endDate: { gte: today } }],
      },
      include: {
        medicalRecord: {
          include: {
            patient: { include: { user: true } },
          },
        },
      },
    });

    for (const treatment of treatments) {
      const frequencyText = treatment.frequency ? ` (${treatment.frequency})` : '';
      await this.notificationsService.create({
        userId: treatment.medicalRecord.patient.userId,
        type: NotificationType.IN_APP,
        title: '💊 Rappel de traitement',
        content: `N'oubliez pas de prendre : ${treatment.medication} ${treatment.dosage || ''}${frequencyText}`,
      });
    }
    this.logger.log(`${treatments.length} rappels de traitement envoyés.`);
  }

  @Cron(CronExpression.EVERY_DAY_AT_9AM)
  async sendAppointmentReminders() {
    this.logger.log('Envoi des rappels de rendez-vous...');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    const dayAfterTomorrow = new Date(tomorrow);
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);

    const appointments = await this.prisma.appointment.findMany({
      where: {
        date: { gte: tomorrow, lt: dayAfterTomorrow },
        status: { not: AppointmentStatus.CANCELLED },
      },
      include: {
        patient: { include: { user: true } },
        doctor: { include: { user: { include: { profile: true } } } },
      },
    });

    for (const apt of appointments) {
      await this.notificationsService.create({
        userId: apt.patient.userId,
        type: NotificationType.IN_APP,
        title: 'Rappel de rendez-vous',
        content: `Vous avez un rendez-vous avec Dr. ${apt.doctor.user.profile?.lastName} demain à ${apt.date.toLocaleTimeString()}.`,
      });
    }
    this.logger.log(`${appointments.length} rappels de rendez-vous envoyés.`);
  }
}