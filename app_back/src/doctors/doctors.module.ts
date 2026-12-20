// src/doctors/doctors.module.ts
import { Module } from '@nestjs/common';
import { DoctorsService } from './doctors.service';
import { DoctorsController } from './doctors.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { MedicalRecordModule } from '../medical-record/medical-record.module';
import { TreatmentsModule } from '../treatment/treatment.module';

@Module({
  imports: [
    PrismaModule,
    NotificationsModule,
    MedicalRecordModule,  // exporte MedicalRecordService
    TreatmentsModule,     // exporte TreatmentsService
  ],
  controllers: [DoctorsController],
  providers: [DoctorsService], // Pas besoin de RolesGuard ou MedicalRecordService ici, ils sont fournis par leurs modules
})
export class DoctorsModule {}