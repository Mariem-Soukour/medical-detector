import { Module, Global } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global() // اجعلها عامة إذا أردت عدم استيرادها في كل وحدة
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}