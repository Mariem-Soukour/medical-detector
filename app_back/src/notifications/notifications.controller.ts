import { Controller, Get, Patch, Delete, Param, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiBody, ApiParam } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { MarkReadDto } from './dto/mark-read.dto';

@ApiTags('notifications')
@ApiBearerAuth()
@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'Liste des notifications de l\'utilisateur connecté' })
  @ApiResponse({ status: 200, description: 'Liste des notifications récupérée avec succès' })
  findAll(@Request() req) {
    return this.notificationsService.findAllForUser(req.user.userId);
  }

  @Get('unread')
  @ApiOperation({ summary: 'Notifications non lues de l\'utilisateur' })
  @ApiResponse({ status: 200, description: 'Liste des notifications non lues récupérée' })
  findUnread(@Request() req) {
    return this.notificationsService.findUnread(req.user.userId);
  }

  @Patch('mark-read')
  @ApiOperation({ summary: 'Marquer une ou plusieurs notifications comme lues' })
  @ApiBody({ type: MarkReadDto, description: 'Liste des IDs de notifications à marquer comme lues' })
  @ApiResponse({ status: 200, description: 'Notifications marquées comme lues' })
  markAsRead(@Request() req, @Body() dto: MarkReadDto) {
    return this.notificationsService.markAsRead(req.user.userId, dto.notificationIds);
  }

  @Patch('mark-all-read')
  @ApiOperation({ summary: 'Marquer toutes les notifications comme lues' })
  @ApiResponse({ status: 200, description: 'Toutes les notifications ont été marquées comme lues' })
  markAllAsRead(@Request() req) {
    return this.notificationsService.markAllAsRead(req.user.userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Supprimer une notification' })
  @ApiParam({ name: 'id', description: 'ID de la notification à supprimer' })
  @ApiResponse({ status: 200, description: 'Notification supprimée avec succès' })
  remove(@Param('id') id: string, @Request() req) {
    return this.notificationsService.remove(id, req.user.userId);
  }
}