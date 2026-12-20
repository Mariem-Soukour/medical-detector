import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { AppointmentResponseDto } from './dto/appointment-response.dto';
import { SearchPatientDto } from './dto/search-patient.dto';
import { Role, AppointmentStatus, NotificationType, Gender } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { isValidAppointmentDate } from '../utils/holidays';

@Injectable()
export class SecretariesService {
  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService,
  ) {}

  private async getDoctorIdBySecretaryUserId(secretaryUserId: string): Promise<string> {
    const secretary = await this.prisma.secretary.findUnique({
      where: { userId: secretaryUserId },
      select: { doctorId: true },
    });
    if (!secretary) throw new ForbiddenException('Secrétaire non trouvée ou non rattachée à un médecin');
    return secretary.doctorId;
  }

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

  async findAvailableSlots(doctorId: string, requestedDate: Date): Promise<string[]> {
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

  // ==================== GESTION DES PATIENTS ====================

  async createPatient(dto: CreatePatientDto, secretaryUserId: string) {
    const doctorId = await this.getDoctorIdBySecretaryUserId(secretaryUserId);
    const finalDoctorId = dto.doctorId || doctorId;
    if (finalDoctorId !== doctorId) {
      throw new ForbiddenException('Vous ne pouvez assigner un patient qu\'à votre médecin attitré.');
    }

    const existingUser = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existingUser) throw new BadRequestException('Email already exists');

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        password: hashedPassword,
        role: Role.PATIENT,
        profile: {
          create: {
            firstName: dto.firstName,
            lastName: dto.lastName,
            phone: dto.phone,
            dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : null,
            address: dto.address,
            gender: dto.gender as Gender,
          },
        },
      },
    });

    const patient = await this.prisma.patient.create({
      data: { userId: user.id, doctorId: finalDoctorId, isActive: false },
      include: { user: { include: { profile: true } } },
    });

    await this.prisma.medicalRecord.create({ data: { patientId: patient.id } });

    return patient;
  }

  async getPatientById(patientId: string, secretaryUserId: string) {
    const doctorId = await this.getDoctorIdBySecretaryUserId(secretaryUserId);
    const patient = await this.prisma.patient.findUnique({
      where: { id: patientId },
      include: {
        user: { include: { profile: true } },
        appointments: { include: { doctor: { include: { user: { include: { profile: true } } } } }, orderBy: { date: 'desc' } },
        visits: { include: { doctor: { include: { user: { include: { profile: true } } } } }, orderBy: { date: 'desc' } },
      },
    });
    if (!patient) throw new NotFoundException('Patient not found');
    if (patient.doctorId !== doctorId) throw new ForbiddenException('Ce patient n\'est pas associé à votre médecin.');
    return patient;
  }

  async updatePatient(patientId: string, dto: UpdatePatientDto, secretaryUserId: string) {
    const doctorId = await this.getDoctorIdBySecretaryUserId(secretaryUserId);
    const patient = await this.prisma.patient.findUnique({
      where: { id: patientId },
      include: { user: { include: { profile: true } }, doctor: true },
    });
    if (!patient) throw new NotFoundException('Patient not found');
    if (patient.doctorId !== doctorId) throw new ForbiddenException('Ce patient n\'est pas associé à votre médecin.');

    const { firstName, lastName, phone, dateOfBirth, address, gender, email, doctorId: newDoctorId } = dto;
    const profileData: any = {};
    if (firstName) profileData.firstName = firstName;
    if (lastName) profileData.lastName = lastName;
    if (phone) profileData.phone = phone;
    if (dateOfBirth) profileData.dateOfBirth = new Date(dateOfBirth);
    if (address) profileData.address = address;
    if (gender) profileData.gender = gender as Gender;

    if (Object.keys(profileData).length > 0) {
      await this.prisma.profile.update({ where: { userId: patient.userId }, data: profileData });
    }
    if (email && email !== patient.user.email) {
      await this.prisma.user.update({ where: { id: patient.userId }, data: { email } });
    }
    if (newDoctorId && newDoctorId !== patient.doctorId) {
      if (newDoctorId !== doctorId) throw new ForbiddenException('Vous ne pouvez assigner un patient qu\'à votre médecin.');
      const doctor = await this.prisma.doctor.findUnique({
        where: { id: newDoctorId },
        include: { user: { include: { profile: true } } },
      });
      if (!doctor) throw new NotFoundException('Doctor not found');
      await this.prisma.patient.update({ where: { id: patientId }, data: { doctorId: newDoctorId } });
      await this.notificationsService.create({
        userId: doctor.userId,
        type: NotificationType.IN_APP,
        title: 'Nouveau patient assigné',
        content: `Le patient ${patient.user.profile?.firstName} ${patient.user.profile?.lastName} vous a été assigné.`,
      });
      await this.notificationsService.create({
        userId: patient.userId,
        type: NotificationType.IN_APP,
        title: 'Médecin assigné',
        content: `Votre médecin traitant est maintenant le Dr. ${doctor.user.profile?.firstName} ${doctor.user.profile?.lastName}.`,
      });
    }
    return this.getPatientById(patientId, secretaryUserId);
  }

  async deletePatient(patientId: string, secretaryUserId: string) {
    const doctorId = await this.getDoctorIdBySecretaryUserId(secretaryUserId);
    const patient = await this.prisma.patient.findUnique({
      where: { id: patientId },
      include: { appointments: { where: { date: { gt: new Date() }, status: { not: AppointmentStatus.CANCELLED } } } },
    });
    if (!patient) throw new NotFoundException('Patient not found');
    if (patient.doctorId !== doctorId) throw new ForbiddenException('Ce patient n\'est pas associé à votre médecin.');
    if (patient.appointments.length > 0) {
      throw new BadRequestException('Cannot delete patient with upcoming appointments. Cancel appointments first.');
    }
    await this.prisma.user.delete({ where: { id: patient.userId } });
    return { message: 'Patient deleted successfully' };
  }

  // ==================== GESTION DES RENDEZ-VOUS ====================

  async createAppointment(dto: CreateAppointmentDto, secretaryUserId: string) {
    const doctorId = await this.getDoctorIdBySecretaryUserId(secretaryUserId);
    const patient = await this.prisma.patient.findUnique({
      where: { id: dto.patientId },
      include: { user: { include: { profile: true } }, doctor: true },
    });
    if (!patient) throw new NotFoundException('Patient not found');
    
    let targetDoctorId = dto.doctorId;
    if (!targetDoctorId) targetDoctorId = doctorId;
    if (targetDoctorId !== doctorId) {
      throw new ForbiddenException('Vous ne pouvez créer un rendez-vous que pour votre médecin attitré.');
    }
    
    const doctor = await this.prisma.doctor.findUnique({
      where: { id: targetDoctorId },
      include: { user: { include: { profile: true } } },
    });
    if (!doctor) throw new NotFoundException('Doctor not found');
    
    const appointmentDate = new Date(dto.date);
    const hourValidation = isValidAppointmentDate(appointmentDate);
    if (!hourValidation.valid) throw new BadRequestException(hourValidation.message);
    
    const isAvailable = await this.checkAvailability(targetDoctorId, appointmentDate);
    if (!isAvailable) {
      const suggestions = await this.findAvailableSlots(targetDoctorId, appointmentDate);
      throw new BadRequestException({
        message: 'Ce créneau n\'est pas disponible. Un délai de 45 minutes est requis entre deux rendez-vous.',
        suggestions: suggestions
      });
    }
    
    if (!patient.doctorId || patient.doctorId !== targetDoctorId) {
      await this.prisma.patient.update({
        where: { id: patient.id },
        data: { 
          doctorId: targetDoctorId,
          isActive: false
        }
      });
    }
    
    const appointment = await this.prisma.appointment.create({
      data: {
        date: appointmentDate,
        reason: dto.reason,
        patientId: patient.id,
        doctorId: targetDoctorId,
        status: AppointmentStatus.PENDING,
      },
      include: {
        patient: { include: { user: { include: { profile: true } } } },
        doctor: { include: { user: { include: { profile: true } } } },
      },
    });
    
    await this.notificationsService.create({
      userId: patient.userId,
      type: NotificationType.IN_APP,
      title: 'Rendez-vous créé',
      content: `Votre rendez-vous avec le Dr. ${doctor.user.profile?.lastName} a été programmé le ${appointment.date.toLocaleString()}.`,
    });
    await this.notificationsService.create({
      userId: doctor.userId,
      type: NotificationType.IN_APP,
      title: 'Nouveau rendez-vous',
      content: `Un rendez-vous avec ${patient.user.profile?.firstName} ${patient.user.profile?.lastName} a été programmé le ${appointment.date.toLocaleString()}.`,
    });
    
    return appointment;
  }

  async respondToAppointmentRequest(appointmentId: string, response: AppointmentResponseDto, secretaryUserId: string) {
    const doctorId = await this.getDoctorIdBySecretaryUserId(secretaryUserId);
    const appointment = await this.prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: {
        patient: { include: { user: { include: { profile: true } } } },
        doctor: { include: { user: { include: { profile: true } } } },
      },
    });
    if (!appointment) throw new NotFoundException('Appointment not found');
    if (appointment.doctorId !== doctorId) throw new ForbiddenException('Ce rendez-vous ne concerne pas votre médecin.');
    
    if (response.accepted) {
      const isAvailable = await this.checkAvailability(appointment.doctorId, appointment.date, appointment.id);
      if (!isAvailable) {
        const suggestions = await this.findAvailableSlots(appointment.doctorId, appointment.date);
        throw new BadRequestException({
          message: 'Ce créneau n\'est plus disponible. 45 minutes sont requises entre deux rendez-vous.',
          suggestions: suggestions
        });
      }
      const updated = await this.prisma.appointment.update({
        where: { id: appointmentId },
        data: { status: AppointmentStatus.CONFIRMED },
        include: {
          patient: { include: { user: { include: { profile: true } } } },
          doctor: { include: { user: { include: { profile: true } } } },
        },
      });
      await this.notificationsService.create({
        userId: appointment.patient.userId,
        type: NotificationType.IN_APP,
        title: 'Rendez-vous confirmé',
        content: `Votre rendez-vous du ${appointment.date.toLocaleString()} a été confirmé.`,
      });
      return updated;
    } else {
      const updated = await this.prisma.appointment.update({
        where: { id: appointmentId },
        data: { status: AppointmentStatus.CANCELLED },
        include: {
          patient: { include: { user: { include: { profile: true } } } },
          doctor: { include: { user: { include: { profile: true } } } },
        },
      });
      
      await this.notificationsService.create({
        userId: appointment.patient.userId,
        type: NotificationType.IN_APP,
        title: 'Rendez-vous refusé',
        content: `Votre demande de rendez-vous du ${appointment.date.toLocaleString()} n'a pas pu être acceptée.`,
      });
      
      if (response.alternativeDate) {
        const newDate = new Date(response.alternativeDate);
        const alternativeAppointment = await this.prisma.appointment.create({
          data: {
            date: newDate,
            reason: appointment.reason,
            patientId: appointment.patientId,
            doctorId: appointment.doctorId,
            status: AppointmentStatus.PENDING,
            notes: `Proposition alternative suite au refus du ${appointment.date.toLocaleString()}`,
          },
          include: {
            patient: { include: { user: { include: { profile: true } } } },
            doctor: { include: { user: { include: { profile: true } } } },
          },
        });
        await this.notificationsService.create({
          userId: appointment.patient.userId,
          type: NotificationType.IN_APP,
          title: 'Proposition de nouveau rendez-vous',
          content: `Une nouvelle proposition de rendez-vous a été créée pour le ${newDate.toLocaleString()}.`,
        });
        return { message: 'Appointment rejected, alternative proposed', alternativeAppointment, cancelledAppointment: updated };
      }
      
      return { message: 'Appointment rejected and cancelled', cancelledAppointment: updated };
    }
  }

  async getAllAppointments(secretaryUserId: string) {
    const doctorId = await this.getDoctorIdBySecretaryUserId(secretaryUserId);
    return this.prisma.appointment.findMany({
      where: { doctorId },
      include: {
        patient: { include: { user: { include: { profile: true } } } },
        doctor: { include: { user: { include: { profile: true } } } },
      },
      orderBy: { date: 'asc' },
    });
  }

  async getTodayAppointments(secretaryUserId: string) {
    const doctorId = await this.getDoctorIdBySecretaryUserId(secretaryUserId);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    return this.prisma.appointment.findMany({
      where: { doctorId, date: { gte: today, lt: tomorrow }, status: { not: AppointmentStatus.CANCELLED } },
      include: {
        patient: { include: { user: { include: { profile: true } } } },
        doctor: { include: { user: { include: { profile: true } } } },
      },
      orderBy: { date: 'asc' },
    });
  }

  async getAppointmentsByPatient(patientId: string, secretaryUserId: string) {
    const doctorId = await this.getDoctorIdBySecretaryUserId(secretaryUserId);
    const patient = await this.prisma.patient.findUnique({ where: { id: patientId }, select: { doctorId: true } });
    if (!patient || patient.doctorId !== doctorId) throw new ForbiddenException('Patient non accessible');
    return this.prisma.appointment.findMany({
      where: { patientId, doctorId },
      include: { doctor: { include: { user: { include: { profile: true } } } } },
      orderBy: { date: 'desc' },
    });
  }

  async getAppointmentsByDoctor(doctorId: string, secretaryUserId: string) {
    const myDoctorId = await this.getDoctorIdBySecretaryUserId(secretaryUserId);
    if (doctorId !== myDoctorId) throw new ForbiddenException('Vous ne pouvez voir que les rendez-vous de votre médecin.');
    return this.prisma.appointment.findMany({
      where: { doctorId },
      include: { patient: { include: { user: { include: { profile: true } } } } },
      orderBy: { date: 'desc' },
    });
  }

  // ==================== RECHERCHE DE PATIENTS ====================

  async searchPatients(criteria: SearchPatientDto, secretaryUserId: string) {
    const doctorId = await this.getDoctorIdBySecretaryUserId(secretaryUserId);
    const { firstName, lastName, phone } = criteria;
    const where: any = { doctorId, isActive: true };
    if (firstName || lastName || phone) {
      where.user = { profile: {} };
      if (firstName) where.user.profile.firstName = { contains: firstName, mode: 'insensitive' };
      if (lastName) where.user.profile.lastName = { contains: lastName, mode: 'insensitive' };
      if (phone) where.user.profile.phone = { contains: phone };
    }
    const patients = await this.prisma.patient.findMany({
      where,
      include: {
        user: { include: { profile: true } },
        doctor: { include: { user: { include: { profile: true } } } },
        appointments: { take: 5, orderBy: { date: 'desc' }, include: { doctor: { include: { user: { include: { profile: true } } } } } },
        visits: { take: 5, orderBy: { date: 'desc' }, include: { doctor: { include: { user: { include: { profile: true } } } } } },
      },
    });
    return patients.map(patient => ({
      ...patient,
      doctorName: patient.doctor ? `Dr. ${patient.doctor.user.profile?.firstName} ${patient.doctor.user.profile?.lastName}` : null,
    }));
  }

  async getUnassignedPatients(secretaryUserId: string) {
    const doctorId = await this.getDoctorIdBySecretaryUserId(secretaryUserId);
    return this.prisma.patient.findMany({
      where: { 
        doctorId: doctorId,
        isActive: false
      },
      include: { user: { include: { profile: true } } },
    });
  }

  async getAllPatients(secretaryUserId: string) {
    const doctorId = await this.getDoctorIdBySecretaryUserId(secretaryUserId);
    return this.prisma.patient.findMany({
      where: { 
        doctorId: doctorId,
        isActive: true 
      },
      include: { user: { include: { profile: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async assignPatient(patientId: string, secretaryUserId: string) {
    const doctorId = await this.getDoctorIdBySecretaryUserId(secretaryUserId);
    const patient = await this.prisma.patient.findUnique({
      where: { id: patientId },
      include: { user: { include: { profile: true } } },
    });
    if (!patient) throw new NotFoundException('Patient not found');
    
    if (patient.doctorId && patient.doctorId !== doctorId) {
      throw new ForbiddenException('Ce patient est déjà assigné à un autre médecin.');
    }
    
    if (patient.isActive) throw new BadRequestException('Patient déjà activé.');

    const updated = await this.prisma.patient.update({
      where: { id: patientId },
      data: { 
        doctorId: doctorId,
        isActive: true 
      },
      include: { user: { include: { profile: true } } },
    });

    await this.notificationsService.create({
      userId: patient.userId,
      type: NotificationType.IN_APP,
      title: 'Compte activé',
      content: `Votre compte a été activé par la secrétaire. Vous pouvez maintenant prendre des rendez-vous.`,
    });

    return updated;
  }

  // ==================== DASHBOARD ====================

  async getDashboard(secretaryUserId: string) {
    const doctorId = await this.getDoctorIdBySecretaryUserId(secretaryUserId);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);

    const [todayAppointments, totalPatients, upcomingAppointments, recentPatients, unassignedPatients, statusCounts] = await Promise.all([
      this.prisma.appointment.findMany({
        where: { doctorId, date: { gte: today, lt: tomorrow }, status: { not: AppointmentStatus.CANCELLED } },
        include: { patient: { include: { user: { include: { profile: true } } } }, doctor: { include: { user: { include: { profile: true } } } } },
        orderBy: { date: 'asc' },
      }),
      this.prisma.patient.count({ where: { doctorId, isActive: true } }),
      this.prisma.appointment.findMany({
        where: { doctorId, date: { gt: tomorrow }, status: { not: AppointmentStatus.CANCELLED } },
        take: 10,
        include: { patient: { include: { user: { include: { profile: true } } } }, doctor: { include: { user: { include: { profile: true } } } } },
        orderBy: { date: 'asc' },
      }),
      this.prisma.patient.findMany({
        take: 5,
        where: { doctorId, isActive: true },
        include: { user: { include: { profile: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.patient.count({ where: { doctorId, isActive: false } }),
      this.prisma.appointment.groupBy({
        by: ['status'],
        where: { doctorId },
        _count: { status: true },
      }),
    ]);

    const appointmentStatusData = statusCounts.map(item => ({
      name: item.status,
      value: item._count.status,
      color: item.status === 'CONFIRMED' ? '#10b981' :
             item.status === 'PENDING' ? '#f59e0b' :
             item.status === 'CANCELLED' ? '#ef4444' : '#3b82f6',
    }));

    return {
      todayAppointments: todayAppointments.map(apt => ({
        id: apt.id,
        time: apt.date,
        patientName: `${apt.patient.user.profile?.firstName} ${apt.patient.user.profile?.lastName}`,
        doctorName: `${apt.doctor.user.profile?.firstName} ${apt.doctor.user.profile?.lastName}`,
        reason: apt.reason,
        status: apt.status,
      })),
      stats: {
        totalAppointmentsToday: todayAppointments.length,
        totalPatients,
        unassignedPatients,
      },
      upcomingAppointments: upcomingAppointments.map(apt => ({
        id: apt.id,
        date: apt.date,
        patientName: `${apt.patient.user.profile?.firstName} ${apt.patient.user.profile?.lastName}`,
        doctorName: `${apt.doctor.user.profile?.firstName} ${apt.doctor.user.profile?.lastName}`,
      })),
      recentPatients: recentPatients.map(p => ({
        id: p.id,
        name: `${p.user.profile?.firstName} ${p.user.profile?.lastName}`,
        phone: p.user.profile?.phone,
      })),
      appointmentStatusData,
    };
  }

  // ==================== MODIFICATION ET SUPPRESSION DE RENDEZ-VOUS ====================

  async updateAppointment(appointmentId: string, dto: UpdateAppointmentDto, secretaryUserId: string) {
    const doctorId = await this.getDoctorIdBySecretaryUserId(secretaryUserId);
    const appointment = await this.prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: {
        patient: { include: { user: { include: { profile: true } } } },
        doctor: { include: { user: { include: { profile: true } } } },
      },
    });
    if (!appointment) throw new NotFoundException('Appointment not found');
    if (appointment.doctorId !== doctorId) throw new ForbiddenException('Ce rendez-vous ne concerne pas votre médecin.');
    
    const updateData: any = {};
    if (dto.date) {
      const newDate = new Date(dto.date);
      if (newDate.getTime() !== appointment.date.getTime()) {
        const hourValidation = isValidAppointmentDate(newDate);
        if (!hourValidation.valid) throw new BadRequestException(hourValidation.message);
        const isAvailable = await this.checkAvailability(dto.doctorId || appointment.doctorId, newDate, appointmentId);
        if (!isAvailable) {
          const suggestions = await this.findAvailableSlots(dto.doctorId || appointment.doctorId, newDate);
          throw new BadRequestException({
            message: 'Ce créneau n\'est pas disponible. Un délai de 45 minutes est requis entre deux rendez-vous.',
            suggestions: suggestions
          });
        }
        updateData.date = newDate;
      }
    }
    if (dto.doctorId && dto.doctorId !== doctorId) throw new ForbiddenException('Vous ne pouvez changer le médecin que pour le vôtre.');
    if (dto.doctorId) updateData.doctorId = dto.doctorId;
    if (dto.reason) updateData.reason = dto.reason;
    if (dto.status) updateData.status = dto.status;
    
    const updated = await this.prisma.appointment.update({
      where: { id: appointmentId },
      data: updateData,
      include: {
        patient: { include: { user: { include: { profile: true } } } },
        doctor: { include: { user: { include: { profile: true } } } },
      },
    });
    
    await this.notificationsService.create({
      userId: updated.patient.userId,
      type: NotificationType.IN_APP,
      title: 'Rendez-vous modifié',
      content: `Votre rendez-vous a été modifié. Nouvelle date : ${updated.date.toLocaleString()}.`,
    });
    await this.notificationsService.create({
      userId: updated.doctor.userId,
      type: NotificationType.IN_APP,
      title: 'Rendez-vous modifié',
      content: `Le rendez-vous avec ${updated.patient.user.profile?.firstName} ${updated.patient.user.profile?.lastName} a été modifié. Nouvelle date : ${updated.date.toLocaleString()}.`,
    });
    return updated;
  }

  async deleteAppointment(appointmentId: string, secretaryUserId: string) {
    const doctorId = await this.getDoctorIdBySecretaryUserId(secretaryUserId);
    const appointment = await this.prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: {
        patient: { include: { user: { include: { profile: true } } } },
        doctor: { include: { user: { include: { profile: true } } } },
      },
    });
    if (!appointment) throw new NotFoundException('Appointment not found');
    if (appointment.doctorId !== doctorId) throw new ForbiddenException('Ce rendez-vous ne concerne pas votre médecin.');
    await this.prisma.appointment.delete({ where: { id: appointmentId } });
    await this.notificationsService.create({
      userId: appointment.patient.userId,
      type: NotificationType.IN_APP,
      title: 'Rendez-vous annulé',
      content: `Votre rendez-vous du ${appointment.date.toLocaleString()} a été annulé.`,
    });
    await this.notificationsService.create({
      userId: appointment.doctor.userId,
      type: NotificationType.IN_APP,
      title: 'Rendez-vous annulé',
      content: `Le rendez-vous avec ${appointment.patient.user.profile?.firstName} ${appointment.patient.user.profile?.lastName} du ${appointment.date.toLocaleString()} a été annulé.`,
    });
    return { message: 'Appointment deleted successfully' };
  }

  // ==================== MÉDECINS ====================

  async getAllDoctors(secretaryUserId: string) {
    const doctorId = await this.getDoctorIdBySecretaryUserId(secretaryUserId);
    const doctor = await this.prisma.doctor.findUnique({
      where: { id: doctorId },
      include: { user: { include: { profile: true } } },
    });
    return doctor ? [doctor] : [];
  }
}