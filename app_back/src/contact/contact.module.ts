import { Module } from '@nestjs/common';
import { ContactController } from './contact.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [PrismaModule, NotificationsModule],
  controllers: [ContactController],
})
export class ContactModule {}