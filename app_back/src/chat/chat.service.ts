import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '@prisma/client';
import { SendMessageDto } from './dto/send-message.dto';
import { ChatGateway } from './chat.gateway';

@Injectable()
export class ChatService {
  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService,
    private chatGateway: ChatGateway,
  ) {}

 async sendMessage(senderId: string, dto: SendMessageDto) {
    if (!senderId) throw new BadRequestException('Utilisateur non authentifié');
    if (!dto.receiverId || !dto.content?.trim()) throw new BadRequestException('Données invalides');

    const receiver = await this.prisma.user.findUnique({ where: { id: dto.receiverId } });
    if (!receiver) throw new NotFoundException('Destinataire introuvable');

    const message = await this.prisma.message.create({
      data: {
        senderId,
        receiverId: dto.receiverId,
        content: dto.content.trim(),
      },
    });

    this.chatGateway.sendMessage(dto.receiverId, message);

    await this.notificationsService.create({
      userId: dto.receiverId,
      type: NotificationType.IN_APP,
      title: 'Nouveau message',
      content: dto.content,
    });

    return message;
  }

  // ✅ GET CONVERSATION
  async getConversation(userId: string, otherUserId: string) {
    if (!otherUserId) {
      throw new NotFoundException('Utilisateur invalide');
    }

    return this.prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId, receiverId: otherUserId },
          { senderId: otherUserId, receiverId: userId },
        ],
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  // ✅ LIST CONVERSATIONS
  async getConversationsList(userId: string) {
    const messages = await this.prisma.message.findMany({
      where: {
        OR: [{ senderId: userId }, { receiverId: userId }],
      },
      orderBy: { createdAt: 'desc' },
      include: {
        sender: { include: { profile: true } },
        receiver: { include: { profile: true } },
      },
    });

    const map = new Map();

    for (const msg of messages) {
      const otherUserId =
        msg.senderId === userId ? msg.receiverId : msg.senderId;

      if (!map.has(otherUserId)) {
        map.set(otherUserId, msg);
      }
    }

    return Array.from(map.values());
  }

  // ✅ MARK SELECTED AS READ
  async markAsRead(userId: string, messageIds: string[]) {
    if (!messageIds?.length) {
      throw new BadRequestException('Liste vide');
    }

    await this.prisma.message.updateMany({
      where: {
        id: { in: messageIds },
        receiverId: userId,
      },
      data: { isRead: true },
    });

    return { success: true };
  }

  // ✅ MARK ALL AS READ
  async markAllAsRead(userId: string, otherUserId: string) {
    if (!otherUserId) {
      throw new BadRequestException('Utilisateur invalide');
    }

    await this.prisma.message.updateMany({
      where: {
        senderId: otherUserId,
        receiverId: userId,
        isRead: false,
      },
      data: { isRead: true },
    });

    return { success: true };
  }
}