// src/treatments/treatment.scheduler.ts
import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '@prisma/client';

@Injectable()
export class TreatmentScheduler {
  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
  ) {}

  // ⏰ كل يوم الساعة 08:00 صباحاً و 20:00 مساءً (بتوقيت الخادم)
  @Cron('0 8,20 * * *')
  async remindPatients() {
    const now = new Date();

    // جلب العلاجات النشطة فقط (تاريخ البدء ≤ اليوم وتاريخ الانتهاء null أو ≥ اليوم)
    const activeTreatments = await this.prisma.treatment.findMany({
      where: {
        startDate: { lte: now },
        OR: [{ endDate: null }, { endDate: { gte: now } }],
      },
      include: {
        medicalRecord: {
          include: { patient: true },
        },
      },
    });

    // تجميع العلاجات حسب المريض لتجنب إرسال إشعار منفصل لكل دواء
    const treatmentsByPatient = new Map<string, string[]>();

    for (const t of activeTreatments) {
      const userId = t.medicalRecord.patient.userId;
      if (!treatmentsByPatient.has(userId)) {
        treatmentsByPatient.set(userId, []);
      }
      treatmentsByPatient.get(userId)!.push(
        `${t.medication} (${t.dosage}) – ${t.frequency}`,
      );
    }

    // إرسال إشعار واحد لكل مريض يحتوي على قائمة أدويته
    for (const [userId, meds] of treatmentsByPatient.entries()) {
      await this.notifications.create({
        userId,
        type: NotificationType.IN_APP,
        title: '💊 تذكير بالعلاج',
        content: `حان موعد تناول:\n${meds.join('\n')}`,
      });
    }
  }
}