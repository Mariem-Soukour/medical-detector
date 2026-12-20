import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateDoctorDto } from './dto/update-doctor.dto';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';
import { UploadAnalysisDto } from './dto/upload-analysis.dto';
import { Role, NotificationType } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class DoctorsService {
  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService,
  ) {}

  async findMe(userId: string) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { userId },
      include: { user: { include: { profile: true } } },
    });
    if (!doctor) throw new NotFoundException('Doctor not found');
    return doctor;
  }

  async updateMe(userId: string, dto: UpdateDoctorDto) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new NotFoundException();

    const { firstName, lastName, phone, specialty } = dto;
    const profileData: any = {};
    if (firstName) profileData.firstName = firstName;
    if (lastName) profileData.lastName = lastName;
    if (phone) profileData.phone = phone;

    if (Object.keys(profileData).length > 0) {
      await this.prisma.profile.update({
        where: { userId },
        data: profileData,
      });
    }

    if (specialty) {
      await this.prisma.doctor.update({
        where: { userId },
        data: { specialty },
      });
    }

    return this.findMe(userId);
  }

  async getDashboard(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });
    if (!user || user.role !== 'DOCTOR') {
      throw new ForbiddenException('Accès réservé aux médecins');
    }

    let doctor = await this.prisma.doctor.findUnique({
      where: { userId },
      include: { user: { include: { profile: true } } }
    });

    if (!doctor) {
      doctor = await this.prisma.doctor.create({
        data: { userId, licenseNumber: 'AUTO_GENERATED' },
        include: { user: { include: { profile: true } } }
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayAppointments = await this.prisma.appointment.findMany({
      where: { doctorId: doctor.id, date: { gte: today, lt: tomorrow }, status: { not: 'CANCELLED' } },
      include: { patient: { include: { user: { include: { profile: true } } } } },
      orderBy: { date: 'asc' },
    });

    const nextAppointment = todayAppointments.length > 0 ? todayAppointments[0] : null;

    const allPatients = await this.prisma.patient.findMany({
      where: { doctorId: doctor.id },
      include: { user: { include: { profile: true } } },
      orderBy: { createdAt: 'desc' },
    });

    const recentPatients = allPatients.slice(0, 5).map(patient => ({
      id: patient.id,
      name: `${patient.user.profile?.firstName} ${patient.user.profile?.lastName}`,
      lastVisit: patient.updatedAt,
    }));

    const upcomingAppointments = await this.prisma.appointment.findMany({
      where: { doctorId: doctor.id, date: { gt: today }, status: { not: 'CANCELLED' } },
      include: { patient: { include: { user: { include: { profile: true } } } } },
      orderBy: { date: 'asc' },
      take: 10,
    });

    const startOfWeek = new Date(today);
    const dayOfWeek = today.getDay();
    const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    startOfWeek.setDate(today.getDate() - daysToMonday);
    startOfWeek.setHours(0, 0, 0, 0);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 7);
    
    const weeklyAppointmentsRaw = await this.prisma.appointment.findMany({
      where: { doctorId: doctor.id, date: { gte: startOfWeek, lt: endOfWeek }, status: { not: 'CANCELLED' } },
    });
    
    const dayNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
    const weeklyData: { name: string; total: number }[] = [];
    for (let i = 0; i < 7; i++) {
      const currentDay = new Date(startOfWeek);
      currentDay.setDate(startOfWeek.getDate() + i);
      currentDay.setHours(0, 0, 0, 0);
      const nextDay = new Date(currentDay);
      nextDay.setDate(currentDay.getDate() + 1);
      
      const count = weeklyAppointmentsRaw.filter(apt => {
        const aptDate = new Date(apt.date);
        return aptDate >= currentDay && aptDate < nextDay;
      }).length;
      
      weeklyData.push({ name: dayNames[i], total: count });
    }

    const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
    const monthlyData: { month: string; consultations: number }[] = [];
    const currentYear = today.getFullYear();
    
    for (let month = 0; month < 12; month++) {
      const startOfMonth = new Date(currentYear, month, 1);
      const endOfMonth = new Date(currentYear, month + 1, 1);
      
      const count = await this.prisma.appointment.count({
        where: { doctorId: doctor.id, date: { gte: startOfMonth, lt: endOfMonth }, status: 'CONFIRMED' },
      });
      
      monthlyData.push({ month: monthNames[month], consultations: count });
    }

    const totalAppointments = await this.prisma.appointment.count({ where: { doctorId: doctor.id } });
    const confirmedAppointments = await this.prisma.appointment.count({ where: { doctorId: doctor.id, status: 'CONFIRMED' } });
    const confirmationRate = totalAppointments > 0 ? Math.round((confirmedAppointments / totalAppointments) * 100) : 0;

    return {
      todayAppointments: todayAppointments.length,
      upcomingAppointmentsCount: upcomingAppointments.length,
      appointments: todayAppointments.map(apt => ({
        id: apt.id,
        time: apt.date,
        patientId: apt.patient.id,
        patientName: `${apt.patient.user.profile?.firstName} ${apt.patient.user.profile?.lastName}`,
        reason: apt.reason,
        status: apt.status,
      })),
      nextAppointment: nextAppointment ? {
        time: nextAppointment.date,
        patientName: `${nextAppointment.patient.user.profile?.firstName} ${nextAppointment.patient.user.profile?.lastName}`,
      } : null,
      recentPatients,
      totalPatients: allPatients.length,
      weeklyAppointments: weeklyData,
      monthlyTrend: monthlyData,
      confirmationRate,
    };
  }

  async getPatientInfo(patientId: string, userId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new ForbiddenException();

    const patient = await this.prisma.patient.findFirst({
      where: { id: patientId, doctorId: doctor.id },
      include: { user: { include: { profile: true } } },
    });
    if (!patient) throw new NotFoundException('Patient not found');

    return {
      id: patient.id,
      firstName: patient.user.profile?.firstName,
      lastName: patient.user.profile?.lastName,
      dateOfBirth: patient.user.profile?.dateOfBirth,
      gender: patient.user.profile?.gender,
      phone: patient.user.profile?.phone,
      address: patient.user.profile?.address,
    };
  }

  async getMedicalRecord(patientId: string, userId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new ForbiddenException();

    const patient = await this.prisma.patient.findFirst({
      where: { id: patientId, doctorId: doctor.id },
    });
    if (!patient) throw new NotFoundException('Patient not found');

    const medicalRecord = await this.prisma.medicalRecord.findUnique({
      where: { patientId },
      include: {
        diseases: true,
        treatments: true,
        surgicalHistories: true,
        analyses: true,
        medicalImages: true,
        notes: { include: { author: { include: { profile: true } } } },
      },
    });
    if (!medicalRecord) throw new NotFoundException('Medical record not found');

    return medicalRecord;
  }

  async updateMedicalRecord(patientId: string, data: any, userId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new ForbiddenException();

    const patient = await this.prisma.patient.findFirst({
      where: { id: patientId, doctorId: doctor.id },
    });
    if (!patient) throw new NotFoundException('Patient not found');

    const medicalRecord = await this.prisma.medicalRecord.findUnique({ where: { patientId } });
    if (!medicalRecord) throw new NotFoundException('Medical record not found');

    const updated = await this.prisma.medicalRecord.update({
      where: { id: medicalRecord.id },
      data: {
        allergies: data.allergies,
        chronicDiseases: data.chronicDiseases,
        bloodType: data.bloodType,
        surgeries: data.surgeries,
        currentMedications: data.currentMedications,
      },
    });

    return updated;
  }

  async updatePatientPermissions(patientId: string, permissions: any) {
    await this.prisma.disease.updateMany({
      where: { medicalRecord: { patientId } },
      data: { isVisibleToPatient: permissions.canViewDiseases }
    });

    await this.prisma.treatment.updateMany({
      where: { medicalRecord: { patientId } },
      data: { isVisibleToPatient: permissions.canViewTreatments }
    });

    await this.prisma.analysis.updateMany({
      where: { medicalRecord: { patientId } },
      data: { isVisibleToPatient: permissions.canViewAnalyses }
    });

    return { message: "Permissions mises à jour" };
  }

  async updateVisibility(patientId: string, entityType: 'disease' | 'treatment' | 'analysis' | 'visit', entityId: string, isVisible: boolean, userId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new ForbiddenException();
    
    const patient = await this.prisma.patient.findFirst({
      where: { id: patientId, doctorId: doctor.id },
    });
    if (!patient) throw new NotFoundException('Patient not found');
    
    let updated;
    switch (entityType) {
      case 'disease':
        updated = await this.prisma.disease.update({ where: { id: entityId }, data: { isVisibleToPatient: isVisible } });
        break;
      case 'treatment':
        updated = await this.prisma.treatment.update({ where: { id: entityId }, data: { isVisibleToPatient: isVisible } });
        break;
      case 'analysis':
        updated = await this.prisma.analysis.update({ where: { id: entityId }, data: { isVisibleToPatient: isVisible } });
        break;
      case 'visit':
        updated = await this.prisma.visit.update({ where: { id: entityId }, data: { isVisibleToPatient: isVisible } });
        break;
      default:
        throw new BadRequestException('Type d\'entité invalide');
    }
    
    return updated;
  }

  async createVisit(patientId: string, visitData: any, userId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new ForbiddenException();

    const patient = await this.prisma.patient.findFirst({
      where: { id: patientId, doctorId: doctor.id },
    });
    if (!patient) throw new NotFoundException('Patient not found');

    const visit = await this.prisma.visit.create({
      data: {
        patientId,
        doctorId: doctor.id,
        diagnosis: visitData.diagnosis,
        treatment: visitData.treatment,
        notes: visitData.notes,
        date: new Date(),
        isVisibleToPatient: visitData.isVisibleToPatient || false,
      },
    });

    return visit;
  }

  async updateVisit(visitId: string, visitData: any, userId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new ForbiddenException();

    const visit = await this.prisma.visit.findFirst({
      where: { id: visitId, doctorId: doctor.id },
    });
    if (!visit) throw new NotFoundException('Visit not found');

    const updated = await this.prisma.visit.update({
      where: { id: visitId },
      data: {
        diagnosis: visitData.diagnosis,
        treatment: visitData.treatment,
        notes: visitData.notes,
        isVisibleToPatient: visitData.isVisibleToPatient,
      },
    });

    return updated;
  }

  async deleteVisit(visitId: string, userId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new ForbiddenException();

    const visit = await this.prisma.visit.findFirst({
      where: { id: visitId, doctorId: doctor.id },
    });
    if (!visit) throw new NotFoundException('Visit not found');

    await this.prisma.visit.delete({ where: { id: visitId } });
    return { message: 'Visit deleted successfully' };
  }

  async createPrescription(dto: CreatePrescriptionDto, userId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new ForbiddenException();

    const patient = await this.prisma.patient.findFirst({
      where: { id: dto.patientId, doctorId: doctor.id },
    });
    if (!patient) throw new NotFoundException('Patient not found');

    const medicalRecord = await this.prisma.medicalRecord.findUnique({
      where: { patientId: patient.id },
    });
    if (!medicalRecord) throw new NotFoundException('Medical record not found');

    const treatment = await this.prisma.treatment.create({
      data: {
        medicalRecordId: medicalRecord.id,
        medication: dto.medication,
        dosage: dto.dosage || '',
        frequency: dto.frequency || '',
        startDate: new Date(),
        endDate: new Date(Date.now() + dto.duration * 24 * 60 * 60 * 1000),
        description: dto.instructions,
        isVisibleToPatient: dto.isVisibleToPatient || false,
      },
    });

    await this.notificationsService.create({
      userId: patient.userId,
      type: NotificationType.IN_APP,
      title: 'Nouvelle prescription',
      content: `Votre médecin vous a prescrit ${dto.medication} ${dto.dosage} pour ${dto.duration} jours.`,
    });

    return treatment;
  }

  async uploadAnalysis(file: Express.Multer.File, dto: UploadAnalysisDto, userId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new ForbiddenException();

    const patient = await this.prisma.patient.findFirst({
      where: { id: dto.patientId, doctorId: doctor.id },
    });
    if (!patient) throw new NotFoundException('Patient not found');

    const medicalRecord = await this.prisma.medicalRecord.findUnique({
      where: { patientId: patient.id },
    });
    if (!medicalRecord) throw new NotFoundException('Medical record not found');

    const originalName = file.originalname;
    const extension = path.extname(originalName);
    const nameWithoutExt = path.basename(originalName, extension);
    
    const cleanName = nameWithoutExt
      .replace(/\s/g, '_')
      .replace(/[éèêëàâäôöûüç]/g, (c) => {
        const accents: { [key: string]: string } = {
          'é': 'e', 'è': 'e', 'ê': 'e', 'ë': 'e',
          'à': 'a', 'â': 'a', 'ä': 'a',
          'ô': 'o', 'ö': 'o',
          'û': 'u', 'ü': 'u',
          'ç': 'c'
        };
        return accents[c] || c;
      })
      .replace(/[^a-zA-Z0-9._-]/g, '');

    const uniqueSuffix = Date.now();
    const finalFileName = `${uniqueSuffix}-${cleanName}${extension}`;
    const fileUrl = `/uploads/${finalFileName}`;

    const uploadDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    
    if (file.buffer) {
      fs.writeFileSync(path.join(uploadDir, finalFileName), file.buffer);
    }

    const analysis = await this.prisma.analysis.create({
      data: {
        medicalRecordId: medicalRecord.id,
        type: dto.type,
        fileUrl,
        notes: dto.notes,
        date: dto.date ? new Date(dto.date) : new Date(),
        isVisibleToPatient: dto.isVisibleToPatient || false,
      },
    });

    await this.notificationsService.create({
      userId: patient.userId,
      type: NotificationType.IN_APP,
      title: 'Nouvelle analyse disponible',
      content: `Votre médecin a ajouté une analyse (${dto.type}) à votre dossier.`,
    });

    return analysis;
  }

  async getPatientHistory(patientId: string, userId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new ForbiddenException();

    const patient = await this.prisma.patient.findFirst({
      where: { id: patientId, doctorId: doctor.id },
    });
    if (!patient) throw new NotFoundException('Patient not found');

    const [visits, treatments, analyses, images, appointments] = await Promise.all([
      this.prisma.visit.findMany({ where: { patientId }, orderBy: { date: 'desc' } }),
      this.prisma.treatment.findMany({ where: { medicalRecord: { patientId } }, orderBy: { startDate: 'desc' } }),
      this.prisma.analysis.findMany({ where: { medicalRecord: { patientId } }, orderBy: { date: 'desc' } }),
      this.prisma.medicalImage.findMany({ where: { medicalRecord: { patientId } }, orderBy: { createdAt: 'desc' } }),
      this.prisma.appointment.findMany({ where: { patientId }, orderBy: { date: 'desc' } }),
    ]);

    return { visits, treatments, analyses, images, appointments };
  }

  async getAiPredictions(patientId: string, userId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new ForbiddenException();

    const patient = await this.prisma.patient.findFirst({
      where: { id: patientId, doctorId: doctor.id },
    });
    if (!patient) throw new NotFoundException('Patient not found');

    return this.prisma.aiAnalysis.findMany({
      where: { patientId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getDiseaseProgression(patientId: string, diseaseName: string, userId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new ForbiddenException();

    const patient = await this.prisma.patient.findFirst({
      where: { id: patientId, doctorId: doctor.id },
    });
    if (!patient) throw new NotFoundException('Patient not found');

    const analyses = await this.prisma.aiAnalysis.findMany({
      where: { patientId },
      orderBy: { createdAt: 'asc' },
    });

    return analyses.map(a => ({
      date: a.createdAt,
      value: a.confidence ? a.confidence * 100 : Math.random() * 100,
    }));
  }

  async getPatients(userId: string, search?: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new ForbiddenException();

    const where: any = { doctorId: doctor.id };
    if (search) {
      where.user = {
        profile: {
          OR: [
            { firstName: { contains: search, mode: 'insensitive' } },
            { lastName: { contains: search, mode: 'insensitive' } },
          ],
        },
      };
    }
    return this.prisma.patient.findMany({
      where,
      include: { user: { include: { profile: true } } },
    });
  }

  // ✅ Ajouter diagnostic IA au dossier médical
  async addAIDiagnosisToMedicalRecord(patientId: string, predictionId: string, userId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new ForbiddenException();

    const patient = await this.prisma.patient.findFirst({
      where: { id: patientId, doctorId: doctor.id },
    });
    if (!patient) throw new NotFoundException('Patient not found');

    const prediction = await this.prisma.aiAnalysis.findUnique({
      where: { id: predictionId },
    });
    if (!prediction) throw new NotFoundException('Prediction not found');

    const diagnosis = await this.prisma.diagnosis.create({
      data: {
        patientId: patient.id,
        predictionId: prediction.id,
        result: prediction.hasSkinCancer ? "Anomalie suspecte détectée" : "Aucune anomalie détectée",
        cancerType: prediction.cancerType,
        confidence: prediction.confidence,
        diagnosis: prediction.llmDiagnosis,
      },
    });

    return diagnosis;
  }

  // ✅ Récupérer tous les diagnostics IA d'un patient
  async getAIDiagnoses(patientId: string, userId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new ForbiddenException();

    const patient = await this.prisma.patient.findFirst({
      where: { id: patientId, doctorId: doctor.id },
    });
    if (!patient) throw new NotFoundException('Patient not found');

    return this.prisma.diagnosis.findMany({
      where: { patientId: patient.id },
      orderBy: { createdAt: 'desc' },
    });
  }
}