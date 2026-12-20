import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role, NotificationType } from '@prisma/client';
import { CreateDiseaseDto } from './dto/create-disease.dto';
import { CreateMedicalImageDto } from './dto/create-medical-image.dto';
import { CreateAnalysisDto } from './dto/create-analysis.dto';
import { CreateNoteDto } from './dto/create-note.dto';
import { CreateSurgicalHistoryDto } from './dto/create-surgical-history.dto';
import { UpdateMedicalRecordGeneralDto } from './dto/update-medical-record-general.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { join } from 'path';
import { writeFile, mkdir } from 'fs/promises';

@Injectable()
export class MedicalRecordService {
  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService,
  ) {}

  private async checkAccess(
    patientId: string,
    userId: string,
    userRole: string,
    writeAccess: boolean = false,
  ) {
    const patient = await this.prisma.patient.findUnique({ where: { id: patientId } });
    if (!patient) throw new NotFoundException('Patient not found');

    const medicalRecord = await this.prisma.medicalRecord.findUnique({
      where: { patientId },
      include: { patient: { include: { user: true } } },
    });
    if (!medicalRecord) throw new NotFoundException('Medical record not found');

    if (userRole === Role.PATIENT) {
      if (patient.userId !== userId) {
        throw new ForbiddenException('Access denied');
      }
    } else if (userRole === Role.DOCTOR) {
      if (writeAccess) {
        /* vérifications supplémentaires si nécessaire */
      }
    } else {
      throw new ForbiddenException('Access denied');
    }

    return medicalRecord;
  }

  async getMedicalRecordIdByPatientId(patientId: string): Promise<string> {
    const record = await this.prisma.medicalRecord.findUnique({
      where: { patientId },
      select: { id: true },
    });
    if (!record) throw new NotFoundException('Medical record not found');
    return record.id;
  }

  async getFullRecord(patientId: string, userId: string, userRole: string) {
    const medicalRecord = await this.checkAccess(patientId, userId, userRole);
    return this.prisma.medicalRecord.findUnique({
      where: { id: medicalRecord.id },
      include: {
        patient: { include: { user: true } },
        treatments: true,
        diseases: true,
        medicalImages: true,
        analyses: true,
        notes: { include: { author: true } },
        surgicalHistories: true,
      },
    });
  }

  async updateGeneralInfo(
    patientId: string,
    dto: UpdateMedicalRecordGeneralDto,
    userId: string,
    userRole: string,
  ) {
    const medicalRecord = await this.checkAccess(patientId, userId, userRole, true);
    const updated = await this.prisma.medicalRecord.update({
      where: { id: medicalRecord.id },
      data: {
        bloodType: dto.bloodType,
        allergies: dto.allergies,
        chronicDiseases: dto.chronicDiseases,
        surgeries: dto.surgeries,
        currentMedications: dto.currentMedications,
        familyHistory: dto.familyHistory,
      },
      include: { patient: { include: { user: true } } },
    });

    await this.notificationsService.create({
      userId: updated.patient.userId,
      type: NotificationType.IN_APP,
      title: 'Mise à jour de votre dossier médical',
      content: 'Vos informations générales ont été mises à jour par votre médecin.',
    });

    return updated;
  }

  // ==================== MALADIES ====================
  async addDisease(patientId: string, dto: CreateDiseaseDto, userId: string, userRole: string) {
    const medicalRecord = await this.checkAccess(patientId, userId, userRole, true);
    const disease = await this.prisma.disease.create({
      data: {
        medicalRecordId: medicalRecord.id,
        name: dto.name,
        diagnosedAt: dto.diagnosedAt ? new Date(dto.diagnosedAt) : null,
        isChronic: dto.isChronic ?? false,
        description: dto.description,
      },
    });

    await this.notificationsService.create({
      userId: medicalRecord.patient.userId,
      type: NotificationType.IN_APP,
      title: 'Nouvelle maladie enregistrée',
      content: `La maladie "${disease.name}" a été ajoutée à votre dossier.`,
    });

    return disease;
  }

  async updateDisease(diseaseId: string, dto: any, userId: string, userRole: string) {
    const disease = await this.prisma.disease.findUnique({
      where: { id: diseaseId },
      include: { medicalRecord: { include: { patient: { include: { user: true } } } } },
    });
    if (!disease) throw new NotFoundException('Disease not found');

    await this.checkAccess(disease.medicalRecord.patientId, userId, userRole, true);

    const updated = await this.prisma.disease.update({
      where: { id: diseaseId },
      data: {
        name: dto.name,
        diagnosedAt: dto.diagnosedAt ? new Date(dto.diagnosedAt) : undefined,
        isChronic: dto.isChronic,
        description: dto.description,
      },
    });

    await this.notificationsService.create({
      userId: disease.medicalRecord.patient.userId,
      type: NotificationType.IN_APP,
      title: 'Maladie modifiée',
      content: `Les informations sur la maladie "${updated.name}" ont été mises à jour.`,
    });

    return updated;
  }

  async deleteDisease(diseaseId: string, userId: string, userRole: string) {
    const disease = await this.prisma.disease.findUnique({
      where: { id: diseaseId },
      include: { medicalRecord: { include: { patient: { include: { user: true } } } } },
    });
    if (!disease) throw new NotFoundException('Disease not found');

    await this.checkAccess(disease.medicalRecord.patientId, userId, userRole, true);

    await this.prisma.disease.delete({ where: { id: diseaseId } });

    await this.notificationsService.create({
      userId: disease.medicalRecord.patient.userId,
      type: NotificationType.IN_APP,
      title: 'Maladie supprimée',
      content: `La maladie "${disease.name}" a été retirée de votre dossier.`,
    });

    return { message: 'Disease deleted' };
  }

  // ==================== IMAGES MÉDICALES ====================
  async addMedicalImage(
    patientId: string,
    dto: CreateMedicalImageDto,
    userId: string,
    userRole: string,
  ) {
    const medicalRecord = await this.checkAccess(patientId, userId, userRole, true);
    const image = await this.prisma.medicalImage.create({
      data: {
        medicalRecordId: medicalRecord.id,
        url: dto.url,
        description: dto.description,
        uploadedBy: dto.uploadedBy,
      },
    });

    if (userRole === Role.DOCTOR) {
      await this.notificationsService.create({
        userId: medicalRecord.patient.userId,
        type: NotificationType.IN_APP,
        title: 'Nouvelle image médicale',
        content: `Une nouvelle image a été ajoutée à votre dossier par votre médecin.`,
      });
    }

    return image;
  }

  async deleteMedicalImage(imageId: string, userId: string, userRole: string) {
    const image = await this.prisma.medicalImage.findUnique({
      where: { id: imageId },
      include: { medicalRecord: { include: { patient: { include: { user: true } } } } },
    });
    if (!image) throw new NotFoundException('Image not found');

    await this.checkAccess(image.medicalRecord.patientId, userId, userRole, true);

    await this.prisma.medicalImage.delete({ where: { id: imageId } });

    await this.notificationsService.create({
      userId: image.medicalRecord.patient.userId,
      type: NotificationType.IN_APP,
      title: 'Image supprimée',
      content: `Une image a été supprimée de votre dossier.`,
    });

    return { message: 'Image deleted' };
  }

  // ==================== ANALYSES ====================

  // ✅ Utilitaire pour créer le dossier uploads automatiquement
  private async ensureUploadsDir() {
    const uploadDir = join(__dirname, '..', '..', 'uploads');
    try {
      await mkdir(uploadDir, { recursive: true });
    } catch (err: any) {
      if (err.code !== 'EEXIST') throw err;
    }
    return uploadDir;
  }

  async addAnalysis(
    patientId: string,
    dto: CreateAnalysisDto,
    userId: string,
    userRole: string,
    file?: Express.Multer.File,
  ) {
    const medicalRecord = await this.checkAccess(patientId, userId, userRole, true);

    let fileUrl = dto.fileUrl || undefined;
    if (file && file.buffer) {
      const uploadDir = await this.ensureUploadsDir();
      const fileName = `${Date.now()}-${file.originalname}`;
      await writeFile(join(uploadDir, fileName), file.buffer);
      fileUrl = `/uploads/${fileName}`;
    }

    const analysis = await this.prisma.analysis.create({
      data: {
        medicalRecordId: medicalRecord.id,
        type: dto.type,
        result: dto.result,
        fileUrl: fileUrl,
        date: dto.date ? new Date(dto.date) : new Date(),
        notes: dto.notes,
      },
    });

    await this.notificationsService.create({
      userId: medicalRecord.patient.userId,
      type: NotificationType.IN_APP,
      title: 'Nouvelle analyse',
      content: `Une analyse de type "${analysis.type}" a été ajoutée à votre dossier.`,
    });

    return analysis;
  }

  async updateAnalysis(
    analysisId: string,
    dto: any,
    userId: string,
    userRole: string,
    file?: Express.Multer.File,
  ) {
    const analysis = await this.prisma.analysis.findUnique({
      where: { id: analysisId },
      include: { medicalRecord: { include: { patient: { include: { user: true } } } } },
    });
    if (!analysis) throw new NotFoundException('Analysis not found');

    await this.checkAccess(analysis.medicalRecord.patientId, userId, userRole, true);

    // Gestion du fichier : si un nouveau fichier est fourni, on l'utilise, sinon on garde l'ancienne URL
    let fileUrl = analysis.fileUrl;
    if (file && file.buffer) {
      const uploadDir = await this.ensureUploadsDir();
      const fileName = `${Date.now()}-${file.originalname}`;
      await writeFile(join(uploadDir, fileName), file.buffer);
      fileUrl = `/uploads/${fileName}`;
    } else if (dto.fileUrl !== undefined) {
      fileUrl = dto.fileUrl;
    }

    const updated = await this.prisma.analysis.update({
      where: { id: analysisId },
      data: {
        type: dto.type ?? analysis.type,
        result: dto.result ?? analysis.result,
        fileUrl: fileUrl,
        date: dto.date ? new Date(dto.date) : analysis.date,
        notes: dto.notes ?? analysis.notes,
      },
    });

    await this.notificationsService.create({
      userId: analysis.medicalRecord.patient.userId,
      type: NotificationType.IN_APP,
      title: 'Analyse modifiée',
      content: `Les résultats de votre analyse "${updated.type}" ont été mises à jour.`,
    });

    return updated;
  }

  async deleteAnalysis(analysisId: string, userId: string, userRole: string) {
    const analysis = await this.prisma.analysis.findUnique({
      where: { id: analysisId },
      include: { medicalRecord: { include: { patient: { include: { user: true } } } } },
    });
    if (!analysis) throw new NotFoundException('Analysis not found');

    await this.checkAccess(analysis.medicalRecord.patientId, userId, userRole, true);

    await this.prisma.analysis.delete({ where: { id: analysisId } });

    await this.notificationsService.create({
      userId: analysis.medicalRecord.patient.userId,
      type: NotificationType.IN_APP,
      title: 'Analyse supprimée',
      content: `Une analyse (${analysis.type}) a été retirée de votre dossier.`,
    });

    return { message: 'Analysis deleted' };
  }

  // ==================== NOTES ====================
  async addNote(patientId: string, dto: CreateNoteDto, userId: string, userRole: string) {
    const medicalRecord = await this.checkAccess(patientId, userId, userRole, true);
    const note = await this.prisma.note.create({
      data: {
        medicalRecordId: medicalRecord.id,
        content: dto.content,
        authorId: dto.authorId,
      },
      include: {
        author: { select: { id: true, email: true, profile: true } },
      },
    });

    await this.notificationsService.create({
      userId: medicalRecord.patient.userId,
      type: NotificationType.IN_APP,
      title: 'Nouvelle note médicale',
      content: `Une note a été ajoutée à votre dossier par votre médecin.`,
    });

    return note;
  }

  async deleteNote(noteId: string, userId: string, userRole: string) {
    const note = await this.prisma.note.findUnique({
      where: { id: noteId },
      include: { medicalRecord: { include: { patient: { include: { user: true } } } } },
    });
    if (!note) throw new NotFoundException('Note not found');

    await this.checkAccess(note.medicalRecord.patientId, userId, userRole, true);

    await this.prisma.note.delete({ where: { id: noteId } });

    await this.notificationsService.create({
      userId: note.medicalRecord.patient.userId,
      type: NotificationType.IN_APP,
      title: 'Note supprimée',
      content: `Une note a été supprimée de votre dossier.`,
    });

    return { message: 'Note deleted' };
  }

  // ==================== ANTÉCÉDENTS CHIRURGICAUX ====================
  async addSurgicalHistory(
    patientId: string,
    dto: CreateSurgicalHistoryDto,
    userId: string,
    userRole: string,
  ) {
    const medicalRecord = await this.checkAccess(patientId, userId, userRole, true);
    const history = await this.prisma.surgicalHistory.create({
      data: {
        medicalRecordId: medicalRecord.id,
        procedure: dto.procedure,
        date: new Date(dto.date),
        hospital: dto.hospital,
        notes: dto.notes,
      },
    });

    await this.notificationsService.create({
      userId: medicalRecord.patient.userId,
      type: NotificationType.IN_APP,
      title: 'Antécédent chirurgical ajouté',
      content: `L'intervention "${history.procedure}" a été ajoutée à votre dossier.`,
    });

    return history;
  }

  async updateSurgicalHistory(historyId: string, dto: any, userId: string, userRole: string) {
    const history = await this.prisma.surgicalHistory.findUnique({
      where: { id: historyId },
      include: { medicalRecord: { include: { patient: { include: { user: true } } } } },
    });
    if (!history) throw new NotFoundException('Surgical history not found');

    await this.checkAccess(history.medicalRecord.patientId, userId, userRole, true);

    const updated = await this.prisma.surgicalHistory.update({
      where: { id: historyId },
      data: {
        procedure: dto.procedure,
        date: dto.date ? new Date(dto.date) : undefined,
        hospital: dto.hospital,
        notes: dto.notes,
      },
    });

    await this.notificationsService.create({
      userId: history.medicalRecord.patient.userId,
      type: NotificationType.IN_APP,
      title: 'Antécédent chirurgical modifié',
      content: `Les informations sur l'intervention "${updated.procedure}" ont été mises à jour.`,
    });

    return updated;
  }

  async deleteSurgicalHistory(historyId: string, userId: string, userRole: string) {
    const history = await this.prisma.surgicalHistory.findUnique({
      where: { id: historyId },
      include: { medicalRecord: { include: { patient: { include: { user: true } } } } },
    });
    if (!history) throw new NotFoundException('Surgical history not found');

    await this.checkAccess(history.medicalRecord.patientId, userId, userRole, true);

    await this.prisma.surgicalHistory.delete({ where: { id: historyId } });

    await this.notificationsService.create({
      userId: history.medicalRecord.patient.userId,
      type: NotificationType.IN_APP,
      title: 'Antécédent chirurgical supprimé',
      content: `L'intervention "${history.procedure}" a été retirée de votre dossier.`,
    });

    return { message: 'Surgical history deleted' };
  }
}