import { Module } from '@nestjs/common';
import { SecretariesService } from './secretaries.service';
import { SecretariesController } from './secretaries.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { RolesGuard } from '../common/guards/roles.guard';

@Module({
  imports: [PrismaModule, NotificationsModule],
  controllers: [SecretariesController],
  providers: [SecretariesService, RolesGuard],
})
export class SecretariesModule {}