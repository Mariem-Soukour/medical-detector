export class SecretaryDashboardDto {
  todayAppointments: {
    id: string;
    time: Date;
    patientId: string;
    patientName: string;
  }[];
  totalAppointmentsToday: number;
}