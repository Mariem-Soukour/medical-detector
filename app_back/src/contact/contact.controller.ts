import { Controller, Post, Body } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '@prisma/client';

@Controller('contact')
export class ContactController {
  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService,
  ) {}

  @Post()
  async sendMessage(@Body() body: { name: string; email: string; message: string; doctorId: string }) {
    // Récupérer le médecin choisi avec son profil
    const doctor = await this.prisma.doctor.findUnique({
      where: { id: body.doctorId },
      include: { 
        user: { 
          include: { profile: true }  // ← inclure le profil
        } 
      },
    });

    if (!doctor) {
      return { success: false, message: 'Médecin non trouvé' };
    }

    // Récupérer les secrétaires de ce médecin uniquement
    const secretaries = await this.prisma.secretary.findMany({
      where: { doctorId: body.doctorId },
      include: { user: true },
    });

    // Nom du médecin pour les notifications
    const doctorName = doctor.user.profile 
      ? `Dr. ${doctor.user.profile.firstName} ${doctor.user.profile.lastName}`
      : 'Dr. (nom non disponible)';

    // Envoyer une notification à chaque secrétaire du médecin
    for (const sec of secretaries) {
      await this.notificationsService.create({
        userId: sec.userId,
        type: NotificationType.IN_APP,
        title: 'Nouveau message de contact',
        content: `Médecin: ${doctorName}\nDe : ${body.name} (${body.email})\nMessage : ${body.message}`,
      });
    }

    // Si le médecin n'a pas de secrétaire, envoyer au médecin directement
    if (secretaries.length === 0) {
      await this.notificationsService.create({
        userId: doctor.userId,
        type: NotificationType.IN_APP,
        title: 'Nouveau message de contact',
        content: `De : ${body.name} (${body.email})\nMessage : ${body.message}`,
      });
    }

    return { success: true, message: 'Message envoyé avec succès.' };
  }
}