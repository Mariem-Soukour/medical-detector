import { Module } from '@nestjs/common';
import { TreatmentsService } from './treatments.service';
import { TreatmentsController } from './treatments.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { TreatmentScheduler } from './treatment.scheduler';

@Module({
  imports: [PrismaModule, NotificationsModule],
  controllers: [TreatmentsController],
  providers: [TreatmentsService, TreatmentScheduler], // 👈 HOUNI TZID
  exports: [TreatmentsService],
})
export class TreatmentsModule {}