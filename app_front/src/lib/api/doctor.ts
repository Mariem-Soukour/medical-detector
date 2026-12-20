import { api } from "../api";

export const doctorApi = {
  getDashboard: () => api.get("/doctors/dashboard"),
  searchPatients: (query: string) =>
    api.get(`/doctors/patients?search=${query}`),

  getAppointments: () => api.get("/appointments"),
  updateAppointmentStatus: (id: string, status: string) =>
    api.patch(`/appointments/${id}/status`, { status }),
};