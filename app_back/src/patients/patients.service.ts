import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType, AppointmentStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { CancelAppointmentDto } from './dto/cancel-appointment.dto';
import { ChatMessageDto } from './dto/chat-message.dto';
import { isValidAppointmentDate } from '../utils/holidays';

@Injectable()
export class PatientsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  private async checkAvailability(doctorId: string, date: Date, excludeAppointmentId?: string): Promise<boolean> {
    const hourValidation = isValidAppointmentDate(date);
    if (!hourValidation.valid) return false;
    
    const start = new Date(date);
    const end = new Date(start.getTime() + 45 * 60000);
    
    const existingAppointments = await this.prisma.appointment.findMany({
      where: {
        doctorId,
        status: { not: AppointmentStatus.CANCELLED },
        NOT: excludeAppointmentId ? { id: excludeAppointmentId } : {},
      },
    });
    
    for (const apt of existingAppointments) {
      const aptStart = new Date(apt.date);
      const aptEnd = new Date(aptStart.getTime() + 45 * 60000);
      
      if ((start >= aptStart && start < aptEnd) ||
          (end > aptStart && end <= aptEnd) ||
          (start <= aptStart && end >= aptEnd) ||
          (Math.abs(start.getTime() - aptStart.getTime()) < 45 * 60000)) {
        return false;
      }
    }
    
    return true;
  }

  private async findAvailableSlots(doctorId: string, requestedDate: Date): Promise<string[]> {
    const suggestions: string[] = [];
    const startOfDay = new Date(requestedDate);
    startOfDay.setHours(8, 0, 0, 0);
    const endOfDay = new Date(requestedDate);
    endOfDay.setHours(18, 0, 0, 0);
    const now = new Date();
    
    const existingAppointments = await this.prisma.appointment.findMany({
      where: {
        doctorId,
        date: { gte: startOfDay, lt: endOfDay },
        status: { not: AppointmentStatus.CANCELLED }
      },
      orderBy: { date: 'asc' }
    });
    
    for (let slot = startOfDay; slot < endOfDay; slot.setMinutes(slot.getMinutes() + 45)) {
      const slotDate = new Date(slot);
      const slotEnd = new Date(slotDate.getTime() + 45 * 60000);
      
      if (slotDate <= now) continue;
      
      let isAvailable = true;
      
      for (const existing of existingAppointments) {
        const existingStart = new Date(existing.date);
        const existingEnd = new Date(existingStart.getTime() + 45 * 60000);
        
        if ((slotDate >= existingStart && slotDate < existingEnd) ||
            (slotEnd > existingStart && slotEnd <= existingEnd) ||
            (slotDate <= existingStart && slotEnd >= existingEnd) ||
            (Math.abs(slotDate.getTime() - existingStart.getTime()) < 45 * 60000)) {
          isAvailable = false;
          break;
        }
      }
      
      if (isAvailable) {
        suggestions.push(slotDate.toISOString());
        if (suggestions.length >= 5) break;
      }
    }
    
    return suggestions;
  }

  async getMyDoctors(userId: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { userId },
      include: {
        appointments: {
          select: { doctor: { include: { user: { include: { profile: true } } } } },
          distinct: ['doctorId'],
        },
      },
    });
    if (!patient) throw new NotFoundException('Patient not found');
    return patient.appointments.map(a => a.doctor);
  }

  async getPatient(userId: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { userId },
      include: { 
        medicalRecord: true, 
        doctor: true,
        user: { include: { profile: true } }
      },
    });
    if (!patient) throw new NotFoundException('Patient not found');
    return patient;
  }

  // ✅ UNE SEULE méthode getProfile (corrigée)
  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });
    if (!user) throw new NotFoundException('User not found');
    
    let roleInfo: any = null;
    
    if (user.role === 'PATIENT') {
      const patient = await this.prisma.patient.findUnique({
        where: { userId },
        include: {
          doctor: { include: { user: { include: { profile: true } } } },
          appointments: {
            where: { status: { in: ['CONFIRMED', 'COMPLETED'] } },
            distinct: ['doctorId'],
            include: {
              doctor: { include: { user: { include: { profile: true } } } }
            }
          }
        }
      });
      
      if (patient) {
        const uniqueDoctors = new Map();
        
        if (patient.doctor) {
          uniqueDoctors.set(patient.doctor.id, {
            id: patient.doctor.id,
            name: `Dr. ${patient.doctor.user.profile?.firstName} ${patient.doctor.user.profile?.lastName}`,
            specialty: patient.doctor.specialty
          });
        }
        
        for (const apt of patient.appointments) {
          if (apt.doctor && !uniqueDoctors.has(apt.doctor.id)) {
            uniqueDoctors.set(apt.doctor.id, {
              id: apt.doctor.id,
              name: `Dr. ${apt.doctor.user.profile?.firstName} ${apt.doctor.user.profile?.lastName}`,
              specialty: apt.doctor.specialty
            });
          }
        }
        
        roleInfo = {
          doctorId: patient.doctorId,
          doctorName: patient.doctor ? `Dr. ${patient.doctor.user.profile?.firstName} ${patient.doctor.user.profile?.lastName}` : null,
          doctors: Array.from(uniqueDoctors.values()),
        };
      }
    }
    
    return { user, roleInfo };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    const updateData: any = {};
    if (dto.phone) updateData.phone = dto.phone;
    if (dto.address) updateData.address = dto.address;
    const updated = await this.prisma.profile.update({ where: { userId }, data: updateData });
    if (dto.email) await this.prisma.user.update({ where: { id: userId }, data: { email: dto.email } });
    return updated;
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    const isPasswordValid = await bcrypt.compare(dto.currentPassword, user.password);
    if (!isPasswordValid) throw new BadRequestException('Current password is incorrect');
    const hashedPassword = await bcrypt.hash(dto.newPassword, 10);
    await this.prisma.user.update({ where: { id: userId }, data: { password: hashedPassword } });
    return { message: 'Password changed successfully' };
  }

  async getAppointments(userId: string) {
    const patient = await this.getPatient(userId);
    return this.prisma.appointment.findMany({
      where: { patientId: patient.id },
      include: { doctor: { include: { user: { include: { profile: true } } } } },
      orderBy: { date: 'desc' },
    });
  }

  async createAppointment(userId: string, dto: CreateAppointmentDto) {
    let patient = await this.prisma.patient.findUnique({
      where: { userId },
      include: { user: { include: { profile: true } } },
    });
    
    if (!patient) {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { profile: true }
      });
      
      patient = await this.prisma.patient.create({
        data: {
          userId: userId,
          doctorId: null,
          isActive: false,
        },
        include: { user: { include: { profile: true } } },
      });
      
      await this.prisma.medicalRecord.create({ data: { patientId: patient.id } });
    }
    
    const doctor = await this.prisma.doctor.findUnique({ 
      where: { id: dto.doctorId }, 
      include: { user: { include: { profile: true } } } 
    });
    if (!doctor) throw new NotFoundException('Doctor not found');
    
    const appointmentDate = new Date(dto.date);
    const hourValidation = isValidAppointmentDate(appointmentDate);
    if (!hourValidation.valid) throw new BadRequestException(hourValidation.message);
    
    const isAvailable = await this.checkAvailability(dto.doctorId, appointmentDate);
    if (!isAvailable) {
      const suggestions = await this.findAvailableSlots(dto.doctorId, appointmentDate);
      throw new BadRequestException({
        message: 'Ce créneau n\'est pas disponible. Un délai de 45 minutes est requis entre deux rendez-vous.',
        suggestions: suggestions
      });
    }
    
    if (!patient.doctorId) {
      await this.prisma.patient.update({
        where: { id: patient.id },
        data: { 
          doctorId: dto.doctorId,
          isActive: false
        }
      });
      
      const secretary = await this.prisma.secretary.findFirst({
        where: { doctorId: dto.doctorId },
        include: { user: true }
      });
      
      if (secretary) {
        await this.notificationsService.create({
          userId: secretary.userId,
          type: NotificationType.IN_APP,
          title: 'Nouveau patient en attente',
          content: `Le patient ${patient.user?.profile?.firstName} ${patient.user?.profile?.lastName} a pris un rendez-vous et est en attente d'activation.`,
        });
      }
    }
    
    const appointment = await this.prisma.appointment.create({
      data: { 
        date: appointmentDate, 
        reason: dto.reason, 
        patientId: patient.id, 
        doctorId: dto.doctorId, 
        status: 'PENDING' 
      },
      include: { doctor: { include: { user: { include: { profile: true } } } } }
    });
    
    await this.notificationsService.create({
      userId: doctor.userId,
      type: NotificationType.IN_APP,
      title: 'Nouveau rendez-vous',
      content: `Un nouveau rendez-vous a été demandé par ${patient.user?.profile?.firstName} ${patient.user?.profile?.lastName} pour le ${appointmentDate.toLocaleString()}`,
    });
    
    return appointment;
  }

  async updateAppointment(userId: string, appointmentId: string, dto: CreateAppointmentDto) {
    const patient = await this.prisma.patient.findUnique({
      where: { userId },
      include: { user: { include: { profile: true } } }
    });
    
    if (!patient) {
      throw new NotFoundException('Patient non trouvé');
    }
    
    const appointment = await this.prisma.appointment.findFirst({
      where: { id: appointmentId, patientId: patient.id },
      include: { doctor: { include: { user: { include: { profile: true } } } } }
    });
    
    if (!appointment) {
      throw new NotFoundException('Rendez-vous non trouvé');
    }
    
    const now = new Date();
    if (new Date(appointment.date) < now) {
      throw new BadRequestException('Impossible de modifier un rendez-vous passé');
    }
    
    if (appointment.status === 'CANCELLED') {
      throw new BadRequestException('Impossible de modifier un rendez-vous annulé');
    }
    
    if (appointment.status === 'COMPLETED') {
      throw new BadRequestException('Impossible de modifier un rendez-vous terminé');
    }
    
    const newDate = new Date(dto.date);
    const hourValidation = isValidAppointmentDate(newDate);
    if (!hourValidation.valid) {
      throw new BadRequestException(hourValidation.message);
    }
    
    const isAvailable = await this.checkAvailability(dto.doctorId, newDate, appointmentId);
    if (!isAvailable) {
      const suggestions = await this.findAvailableSlots(dto.doctorId, newDate);
      throw new BadRequestException({
        message: 'Ce créneau n\'est pas disponible. Un délai de 45 minutes est requis entre deux rendez-vous.',
        suggestions: suggestions
      });
    }
    
    const updated = await this.prisma.appointment.update({
      where: { id: appointmentId },
      data: {
        date: newDate,
        reason: dto.reason || appointment.reason,
        status: 'PENDING',
      },
      include: {
        doctor: { include: { user: { include: { profile: true } } } }
      }
    });
    
    const patientName = `${patient.user?.profile?.firstName || ''} ${patient.user?.profile?.lastName || ''}`.trim();
    
    await this.notificationsService.create({
      userId: appointment.doctor.userId,
      type: NotificationType.IN_APP,
      title: 'Modification de rendez-vous',
      content: `${patientName} a modifié son rendez-vous pour le ${newDate.toLocaleString()}. En attente de confirmation.`,
    });
    
    return updated;
  }

  async cancelAppointment(userId: string, dto: CancelAppointmentDto) {
    const patient = await this.prisma.patient.findUnique({
      where: { userId },
      include: { user: { include: { profile: true } } }
    });
    
    if (!patient) throw new NotFoundException('Patient non trouvé');
    
    const appointment = await this.prisma.appointment.findFirst({
      where: { id: dto.appointmentId, patientId: patient.id },
      include: { doctor: { include: { user: { include: { profile: true } } } } }
    });
    
    if (!appointment) throw new NotFoundException('Rendez-vous non trouvé');
    
    const now = new Date();
    if (new Date(appointment.date) < now) {
      throw new BadRequestException('Impossible d\'annuler un rendez-vous passé');
    }
    
    return this.prisma.appointment.update({ 
      where: { id: dto.appointmentId, patientId: patient.id }, 
      data: { status: 'CANCELLED' } 
    });
  }

  async getMedicalRecord(userId: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { userId },
      include: { 
        medicalRecord: true, 
        doctor: true,
        user: { include: { profile: true } }
      },
    });
    if (!patient) throw new NotFoundException('Patient not found');
    return this.prisma.medicalRecord.findUnique({
      where: { patientId: patient.id },
      include: { treatments: { where: { isVisibleToPatient: true } }, diseases: true, analyses: true, notes: true },
    });
  }

  async getVisitsHistory(userId: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { userId },
      include: { user: { include: { profile: true } } }
    });
    if (!patient) throw new NotFoundException('Patient not found');
    return this.prisma.visit.findMany({ where: { patientId: patient.id }, orderBy: { date: 'desc' } });
  }

  async getCurrentTreatments(userId: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { userId },
      include: { user: { include: { profile: true } } }
    });
    if (!patient) throw new NotFoundException('Patient not found');
    const now = new Date();
    return this.prisma.treatment.findMany({ where: { medicalRecord: { patientId: patient.id }, startDate: { lte: now } } });
  }

  async getMedicalFiles(userId: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { userId },
      include: { user: { include: { profile: true } } }
    });
    if (!patient) throw new NotFoundException('Patient not found');
    return this.prisma.medicalRecord.findUnique({ where: { patientId: patient.id }, include: { analyses: true } });
  }

  async sendMessageToDoctor(userId: string, dto: ChatMessageDto) {
    return this.prisma.chatMessage.create({ data: { userId, message: dto.message, response: '' } });
  }

  async getDashboard(userId: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { userId },
      include: { user: { include: { profile: true } } }
    });
    if (!patient) throw new NotFoundException('Patient not found');
    
    const totalVisits = await this.prisma.visit.count({
      where: { patientId: patient.id }
    });
    
    const now = new Date();
    const activeTreatments = await this.prisma.treatment.count({
      where: { 
        medicalRecord: { patientId: patient.id },
        OR: [
          { endDate: null },
          { endDate: { gt: now } }
        ]
      }
    });
    
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentAnalyses = await this.prisma.analysis.count({
      where: { 
        medicalRecord: { patientId: patient.id },
        date: { gte: thirtyDaysAgo }
      }
    });
    
    return { 
      totalVisits,
      activeTreatments,
      recentAnalyses,
    };
  }

  async getProgressionData(patientId: string) {
    return [{ date: "Jan 2026", value: 30 }];
  }
}