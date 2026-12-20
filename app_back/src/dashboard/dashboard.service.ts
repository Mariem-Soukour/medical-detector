import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role, AppointmentStatus } from '@prisma/client';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  // ==================== STATISTIQUES PUBLIQUES (anonymes) ====================
  async getPublicStats() {
    const consultations = await this.prisma.appointment.count({
      where: { status: AppointmentStatus.CONFIRMED },
    });
    const patients = await this.prisma.patient.count({
      where: { doctorId: { not: null } }, // patients assignés à un médecin
    });
    const doctors = await this.prisma.doctor.count();
    const satisfaction = 98; // à modifier selon vos enquêtes de satisfaction réelles

    // ==================== ACTIVITÉ HEBDOMADAIRE ====================
    const weeklyActivity: Array<{ day: string; value: number }> = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const day = new Date();
      day.setDate(today.getDate() - i);
      day.setHours(0, 0, 0, 0);
      const nextDay = new Date(day);
      nextDay.setDate(day.getDate() + 1);
      
      const count = await this.prisma.appointment.count({
        where: {
          status: AppointmentStatus.CONFIRMED,
          date: { gte: day, lt: nextDay },
        },
      });
      
      const dayNames = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
      weeklyActivity.push({
        day: dayNames[day.getDay()],
        value: count,
      });
    }

    return { consultations, patients, doctors, satisfaction, weeklyActivity };
  }

  async getPublicTrend() {
    // Récupère les 7 derniers jours (incluant aujourd'hui)
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    // Grouper par jour (format YYYY-MM-DD)
    const appointments = await this.prisma.appointment.groupBy({
      by: ['date'],
      where: {
        status: AppointmentStatus.CONFIRMED,
        date: { gte: start, lte: end },
      },
      _count: { id: true },
    });

    // Créer un map jour -> nombre
    const dayMap = new Map();
    appointments.forEach(item => {
      const dateStr = item.date.toISOString().split('T')[0];
      dayMap.set(dateStr, item._count.id);
    });

    // Générer les 7 derniers jours avec noms
    const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
    const result: Array<{ name: string; consultations: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = days[d.getDay()];
      result.push({
        name: dayName,
        consultations: dayMap.get(dateStr) || 0,
      });
    }
    return result;
  }

  async getPublicStatus() {
    const total = await this.prisma.appointment.count();
    if (total === 0) return [];

    const confirmed = await this.prisma.appointment.count({ where: { status: AppointmentStatus.CONFIRMED } });
    const pending = await this.prisma.appointment.count({ where: { status: AppointmentStatus.PENDING } });
    const cancelled = await this.prisma.appointment.count({ where: { status: AppointmentStatus.CANCELLED } });
    const completed = await this.prisma.appointment.count({ where: { status: AppointmentStatus.COMPLETED } });

    return [
      { name: 'Confirmés', value: Math.round((confirmed / total) * 100), color: '#10b981' },
      { name: 'En attente', value: Math.round((pending / total) * 100), color: '#f59e0b' },
      { name: 'Annulés', value: Math.round((cancelled / total) * 100), color: '#ef4444' },
      { name: 'Terminés', value: Math.round((completed / total) * 100), color: '#3b82f6' },
    ];
  }

  // ==================== PATIENT DASHBOARD ====================
  async getPatientDashboard(userId: string) {
    const patient = await this.prisma.patient.findUnique({ where: { userId } });
    if (!patient) throw new ForbiddenException('Access denied');

    const upcomingAppointments = await this.prisma.appointment.findMany({
      where: { patientId: patient.id, date: { gte: new Date() }, status: { not: AppointmentStatus.CANCELLED } },
      include: { doctor: { include: { user: { include: { profile: true } } } } },
      orderBy: { date: 'asc' },
      take: 10,
    });

    const visitHistory = await this.prisma.visit.findMany({
      where: { patientId: patient.id },
      include: { doctor: { include: { user: { include: { profile: true } } } } },
      orderBy: { date: 'desc' },
      take: 10,
    });

    const medicalRecord = await this.prisma.medicalRecord.findUnique({
      where: { patientId: patient.id },
      include: { treatments: { where: { OR: [{ endDate: null }, { endDate: { gte: new Date() } }] }, orderBy: { startDate: 'desc' } } },
    });

    const fullMedicalRecord = await this.prisma.medicalRecord.findUnique({
      where: { patientId: patient.id },
      include: { diseases: true, treatments: true, surgicalHistories: true, analyses: true, medicalImages: true },
    });

    return {
      upcomingAppointments,
      visitHistory,
      currentTreatments: medicalRecord?.treatments || [],
      medicalRecord: fullMedicalRecord,
    };
  }

  // ==================== SECRETARY DASHBOARD ====================
  async getSecretaryDashboard() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayAppointments = await this.prisma.appointment.findMany({
      where: { date: { gte: today, lt: tomorrow }, status: { not: AppointmentStatus.CANCELLED } },
      include: {
        patient: { include: { user: { include: { profile: true } } } },
        doctor: { include: { user: { include: { profile: true } } } },
      },
      orderBy: { date: 'asc' },
    });

    const totalAppointmentsToday = todayAppointments.length;
    const formattedTodayAppointments = todayAppointments.map(apt => ({
      id: apt.id,
      time: apt.date,
      patientId: apt.patient.id,
      patientName: `${apt.patient.user.profile?.firstName} ${apt.patient.user.profile?.lastName}`,
      doctorName: `${apt.doctor.user.profile?.firstName} ${apt.doctor.user.profile?.lastName}`,
      status: apt.status,
      reason: apt.reason,
    }));

    const totalPatients = await this.prisma.patient.count();
    const unassignedPatients = await this.prisma.patient.count({ where: { doctorId: null } });

    const statsByStatus = await this.prisma.appointment.groupBy({
      by: ['status'],
      where: { status: { not: AppointmentStatus.CANCELLED } },
      _count: { status: true },
    });

    const appointmentStatusData = statsByStatus.map(stat => ({
      name: stat.status,
      value: stat._count.status,
      color: this.getStatusColor(stat.status),
    }));

    const appointmentsByDoctorRaw = await this.prisma.appointment.groupBy({
      by: ['doctorId'],
      where: { status: { not: AppointmentStatus.CANCELLED } },
      _count: { doctorId: true },
    });

    const doctorIds = appointmentsByDoctorRaw.map(item => item.doctorId);
    const doctors = await this.prisma.doctor.findMany({
      where: { id: { in: doctorIds } },
      include: { user: { include: { profile: true } } },
    });

    const appointmentsByDoctor = appointmentsByDoctorRaw.map(item => {
      const doctor = doctors.find(d => d.id === item.doctorId);
      return {
        doctor: doctor ? `Dr. ${doctor.user.profile?.firstName} ${doctor.user.profile?.lastName}` : 'Inconnu',
        total: item._count.doctorId,
      };
    });

    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);
    const upcomingAppointments = await this.prisma.appointment.findMany({
      where: { date: { gte: today, lt: nextWeek }, status: { not: AppointmentStatus.CANCELLED } },
      include: {
        patient: { include: { user: { include: { profile: true } } } },
        doctor: { include: { user: { include: { profile: true } } } },
      },
      orderBy: { date: 'asc' },
      take: 10,
    });

    const formattedUpcoming = upcomingAppointments.map(apt => ({
      id: apt.id,
      date: apt.date,
      patientName: `${apt.patient.user.profile?.firstName} ${apt.patient.user.profile?.lastName}`,
      doctorName: `${apt.doctor.user.profile?.firstName} ${apt.doctor.user.profile?.lastName}`,
    }));

    const recentPatients = await this.prisma.patient.findMany({
      take: 5,
      include: { user: { include: { profile: true } }, doctor: { include: { user: { include: { profile: true } } } } },
      orderBy: { createdAt: 'desc' },
    });

    const formattedRecentPatients = recentPatients.map(p => ({
      id: p.id,
      name: `${p.user.profile?.firstName} ${p.user.profile?.lastName}`,
      phone: p.user.profile?.phone,
      doctorName: p.doctor ? `Dr. ${p.doctor.user.profile?.firstName} ${p.doctor.user.profile?.lastName}` : 'Non assigné',
    }));

    return {
      todayAppointments: formattedTodayAppointments,
      stats: { totalAppointmentsToday, totalPatients, unassignedPatients },
      appointmentStatusData,
      appointmentsByDoctor,
      upcomingAppointments: formattedUpcoming,
      recentPatients: formattedRecentPatients,
    };
  }

  private getStatusColor(status: string): string {
    switch (status) {
      case AppointmentStatus.CONFIRMED: return '#10b981';
      case AppointmentStatus.PENDING: return '#f59e0b';
      case AppointmentStatus.CANCELLED: return '#ef4444';
      case AppointmentStatus.COMPLETED: return '#3b82f6';
      default: return '#6b7280';
    }
  }

  // ==================== DOCTOR DASHBOARD ====================
  async getDoctorDashboard(userId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new ForbiddenException('Access denied');

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const totalAppointmentsToday = await this.prisma.appointment.count({
      where: { doctorId: doctor.id, date: { gte: today, lt: tomorrow }, status: { not: AppointmentStatus.CANCELLED } },
    });

    const upcomingAppointments = await this.prisma.appointment.findMany({
      where: { doctorId: doctor.id, date: { gte: new Date() }, status: { not: AppointmentStatus.CANCELLED } },
      include: { patient: { include: { user: { include: { profile: true } } } } },
      orderBy: { date: 'asc' },
      take: 10,
    });

    const recentPatients = await this.prisma.visit.findMany({
      where: { doctorId: doctor.id },
      include: { patient: { include: { user: { include: { profile: true } } } } },
      orderBy: { date: 'desc' },
      distinct: ['patientId'],
      take: 5,
    });

    return {
      totalAppointmentsToday,
      upcomingAppointments,
      recentPatients: recentPatients.map(v => v.patient),
    };
  }

  // ==================== RECHERCHE & DÉTAILS (secrétaire) ====================
  async searchPatients(query: string) {
    return this.prisma.patient.findMany({
      where: {
        OR: [
          { user: { profile: { firstName: { contains: query, mode: 'insensitive' } } } },
          { user: { profile: { lastName: { contains: query, mode: 'insensitive' } } } },
          { user: { email: { contains: query, mode: 'insensitive' } } },
        ],
      },
      include: {
        user: { include: { profile: true } },
        visits: { orderBy: { date: 'desc' }, take: 5 },
        appointments: { orderBy: { date: 'desc' }, take: 5 },
      },
    });
  }

  async getPatientDetailsForSecretary(patientId: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { id: patientId },
      include: {
        user: { include: { profile: true } },
        visits: { include: { doctor: { include: { user: { include: { profile: true } } } } }, orderBy: { date: 'desc' } },
        appointments: { include: { doctor: { include: { user: { include: { profile: true } } } } }, orderBy: { date: 'desc' } },
      },
    });
    if (!patient) throw new NotFoundException('Patient not found');
    return patient;
  }
}