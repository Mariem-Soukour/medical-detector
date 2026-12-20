import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTreatmentDto } from './dto/create-treatment.dto';
import { UpdateTreatmentDto } from './dto/update-treatment.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '@prisma/client';

@Injectable()
export class TreatmentsService {
  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
  ) {}

  async create(dto: CreateTreatmentDto) {
    // S'assurer que medicalRecordId est présent
    if (!dto.medicalRecordId) {
      throw new BadRequestException('medicalRecordId is required');
    }

    const treatment = await this.prisma.treatment.create({
      data: {
        medicalRecordId: dto.medicalRecordId,
        medication: dto.medication,
        dosage: dto.dosage,
        frequency: dto.frequency,
        description: dto.description,
        startDate: new Date(dto.startDate),
        endDate: dto.endDate ? new Date(dto.endDate) : null,
        isVisibleToPatient: dto.isVisibleToPatient ?? true,
      },
      include: {
        medicalRecord: {
          include: { patient: { include: { user: true } } },
        },
      },
    });

    await this.notifications.create({
      userId: treatment.medicalRecord.patient.userId,
      type: NotificationType.IN_APP,
      title: 'Nouveau traitement',
      content: `Un traitement ${treatment.medication} a été ajouté à votre dossier.`,
    });

    return treatment;
  }

  async findByMedicalRecord(medicalRecordId: string) {
    return this.prisma.treatment.findMany({
      where: { medicalRecordId },
      orderBy: { startDate: 'desc' },
    });
  }

  // ✅ NOUVEAU: Récupérer un traitement par son ID
  async findOne(id: string) {
    const treatment = await this.prisma.treatment.findUnique({
      where: { id },
      include: {
        medicalRecord: {
          include: {
            patient: {
              include: {
                user: {
                  include: { profile: true }
                }
              }
            }
          }
        }
      }
    });
    
    if (!treatment) {
      throw new NotFoundException(`Treatment with ID ${id} not found`);
    }
    
    return treatment;
  }

  async update(id: string, dto: UpdateTreatmentDto) {
    const existing = await this.prisma.treatment.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Treatment not found');

    const updateData: any = {};
    if (dto.medication !== undefined) updateData.medication = dto.medication;
    if (dto.dosage !== undefined) updateData.dosage = dto.dosage;
    if (dto.frequency !== undefined) updateData.frequency = dto.frequency;
    if (dto.description !== undefined) updateData.description = dto.description;
    if (dto.startDate !== undefined) updateData.startDate = new Date(dto.startDate);
    if (dto.endDate !== undefined) updateData.endDate = dto.endDate ? new Date(dto.endDate) : null;
    if (dto.isVisibleToPatient !== undefined) updateData.isVisibleToPatient = dto.isVisibleToPatient;

    const treatment = await this.prisma.treatment.update({
      where: { id },
      data: updateData,
      include: {
        medicalRecord: {
          include: { patient: { include: { user: true } } },
        },
      },
    });

    await this.notifications.create({
      userId: treatment.medicalRecord.patient.userId,
      type: NotificationType.IN_APP,
      title: 'Traitement modifié',
      content: `Votre traitement ${treatment.medication} a été mis à jour.`,
    });

    return treatment;
  }

  async remove(id: string) {
    const treatment = await this.prisma.treatment.findUnique({
      where: { id },
      include: {
        medicalRecord: {
          include: { patient: { include: { user: true } } },
        },
      },
    });
    if (!treatment) throw new NotFoundException('Treatment not found');

    await this.prisma.treatment.delete({ where: { id } });

    await this.notifications.create({
      userId: treatment.medicalRecord.patient.userId,
      type: NotificationType.IN_APP,
      title: 'Traitement supprimé',
      content: `Le traitement ${treatment.medication} a été supprimé de votre dossier.`,
    });

    return { message: 'Treatment deleted successfully' };
  }
}