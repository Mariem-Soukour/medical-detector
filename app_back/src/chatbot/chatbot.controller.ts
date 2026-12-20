import { Controller, Post, Body, UseGuards, Request, Get } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { ChatbotService } from './chatbot.service';
import { ChatQueryDto } from './dto/chat-query.dto';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('chatbot')
@Controller('chatbot')
export class ChatbotController {
  constructor(private readonly chatbotService: ChatbotService) {}

  @Post('message')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Envoyer un message au chatbot (accessible à tous)' })
  @ApiBody({ type: ChatQueryDto })
  @ApiResponse({ status: 201, description: 'Réponse du chatbot' })
  async sendMessage(@Body() query: ChatQueryDto, @Request() req) {
    if (req.user) {
      query.userId = req.user.userId;
    }
    return this.chatbotService.processMessage(query);
  }

  @Get('history')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.PATIENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Historique des conversations (patient uniquement)' })
  @ApiResponse({ status: 200, description: 'Liste des messages' })
  async getHistory(@Request() req) {
    return this.chatbotService.getHistory(req.user.userId);
  }
}