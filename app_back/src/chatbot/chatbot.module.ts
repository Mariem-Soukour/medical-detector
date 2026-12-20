import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ChatbotService } from './chatbot.service';
import { ChatbotController } from './chatbot.controller';
import { MedicalKnowledgeBaseService } from './medical-knowledge-base.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [HttpModule, PrismaModule],
  controllers: [ChatbotController],
  providers: [ChatbotService, MedicalKnowledgeBaseService],
  exports: [ChatbotService],
})
export class ChatbotModule {}