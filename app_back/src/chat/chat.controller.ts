import {
  Controller, Get, Post, Patch, Body, Param, UseGuards, Request,
} from '@nestjs/common';
import { ChatService } from './chat.service';
import { SendMessageDto } from './dto/send-message.dto';
import { MarkReadDto } from './dto/mark-read.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('send')
  sendMessage(@Request() req, @Body() dto: SendMessageDto) {
    return this.chatService.sendMessage(req.user.userId, dto);  // ✅ userId
  }

  @Get('conversations')
  getConversations(@Request() req) {
    return this.chatService.getConversationsList(req.user.userId);
  }

  @Get('conversation/:userId')
  getConversation(@Request() req, @Param('userId') otherUserId: string) {
    return this.chatService.getConversation(req.user.userId, otherUserId);
  }

  @Patch('mark-read')
  markRead(@Request() req, @Body() dto: MarkReadDto) {
    return this.chatService.markAsRead(req.user.userId, dto.messageIds);
  }

  @Patch('mark-all-read/:userId')
  markAllRead(@Request() req, @Param('userId') otherUserId: string) {
    return this.chatService.markAllAsRead(req.user.userId, otherUserId);
  }
}