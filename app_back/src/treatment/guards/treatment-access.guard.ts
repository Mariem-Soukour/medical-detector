// src/treatments/guards/treatment-access.guard.ts
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service'; // vérifie ce chemin
import { Role } from '@prisma/client';

@Injectable()
export class TreatmentAccessGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const method = request.method;

    if (user.role === Role.DOCTOR) {
      return true;
    }

    if (user.role === Role.PATIENT) {
      if (method !== 'GET') {
        throw new ForbiddenException('Seuls les médecins peuvent modifier les traitements');
      }

      let medicalRecordId: string | undefined;

      if (request.params.medicalRecordId) {
        medicalRecordId = request.params.medicalRecordId;
      } else if (request.body.medicalRecordId) {
        medicalRecordId = request.body.medicalRecordId;
      } else if (request.params.id) {
        const treatment = await this.prisma.treatment.findUnique({
          where: { id: request.params.id },
          select: { medicalRecordId: true },
        });
        if (!treatment) throw new NotFoundException('Traitement non trouvé');
        medicalRecordId = treatment.medicalRecordId;
      }

      if (!medicalRecordId) {
        throw new ForbiddenException('Dossier médical non spécifié');
      }

      const patient = await this.prisma.patient.findUnique({
        where: { userId: user.userId },
        include: { medicalRecord: true },
      });

      if (!patient) throw new ForbiddenException('Patient non trouvé');
      if (patient.medicalRecord?.id !== medicalRecordId) {
        throw new ForbiddenException('Accès non autorisé à ce dossier');
      }

      return true;
    }

    throw new ForbiddenException('Rôle non autorisé');
  }
}