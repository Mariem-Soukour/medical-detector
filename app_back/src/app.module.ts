import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { PatientsModule } from './patients/patients.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { VisitsModule } from './visits/visits.module';
import { MedicalRecordModule } from './medical-record/medical-record.module';
import { NotificationsModule } from './notifications/notifications.module';
import { TasksModule } from './tasks/tasks.module';
import { AiModule } from './ai/ai.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { DoctorsModule } from './doctors/doctors.module';
import { SecretariesModule } from './secretaries/secretaries.module';
import { ChatbotModule } from './chatbot/chatbot.module';
import { PublicModule } from './public/public.module';
import { UsersModule } from './users/users.module';
import { TreatmentsModule } from './treatment/treatment.module';
import { ScheduleModule } from '@nestjs/schedule';
import { ContactModule } from './contact/contact.module';
import { ChatModule } from './chat/chat.module';  
import { AdminModule } from './admin/admin.module';
import { FileModule } from './file/file.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    AuthModule,
    PrismaModule,
    PatientsModule,
    AppointmentsModule,
    VisitsModule,
    NotificationsModule,
    AiModule,
    MedicalRecordModule,
    DoctorsModule,
    TasksModule,
    DashboardModule,
    SecretariesModule,
    ChatbotModule,
    PublicModule,
    UsersModule,
    TreatmentsModule,
    ContactModule,
    ChatModule,
    AdminModule,
    FileModule,
  ],
})
export class AppModule {}