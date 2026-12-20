import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (email: string, password: string) =>
    api.post("/auth/login", { email, password }),
  register: (data: any) => api.post("/auth/register", data),
};

export const patientApi = {
  getProfile: () => api.get("/patients/profile"),
  getDashboard: () => api.get("/patients/dashboard"),
  getAppointments: () => api.get("/patients/appointments"),
  createAppointment: (data: { doctorId: string; date: string; reason?: string }) =>
    api.post("/patients/appointments", data),
  cancelAppointment: (appointmentId: string, reason?: string) =>
    api.post("/patients/appointments/cancel", { appointmentId, reason }),
  getMedicalRecord: () => api.get("/patients/medical-record"),
  getVisits: () => api.get("/patients/visits"),
  getTreatments: () => api.get("/patients/treatments"),
  getAiResults: () => api.get("/patients/ai-results"),
};

export const notificationApi = {
  getNotifications: () => api.get("/notifications"),
  markAsRead: (notificationIds: string[]) =>
    api.patch("/notifications/mark-read", { notificationIds }),
  markAllAsRead: () => api.patch("/notifications/mark-all-read"),
};

export const doctorApi = {
  getProfile: () => api.get("/doctors/me"),
  getDashboard: () => api.get("/doctors/dashboard"),
  getPatientInfo: (patientId: string) => api.get(`/doctors/patient/${patientId}`),
  getPatientMedicalRecord: (patientId: string) =>
    api.get(`/doctors/patient/${patientId}/medical-record`),
  createVisit: (patientId: string, data: any) =>
    api.post(`/doctors/patient/${patientId}/visit`, data),
  prescribe: (data: any) => api.post("/doctors/prescription", data),
};

export const secretaryApi = {
  getDashboard: () => api.get("/secretaries/dashboard"),
  getPatients: () => api.get("/secretaries/patients"),
  getPatientById: (id: string) => api.get(`/secretaries/patients/${id}`),
  createPatient: (data: any) => api.post("/secretaries/patients", data),
  updatePatient: (id: string, data: any) => api.patch(`/secretaries/patients/${id}`, data),
  deletePatient: (id: string) => api.delete(`/secretaries/patients/${id}`),
  searchPatients: (query: string) => api.get(`/secretaries/patients/search?q=${query}`),
  getAppointments: () => api.get("/secretaries/appointments"),
  getTodayAppointments: () => api.get("/secretaries/appointments/today"),
  createAppointment: (data: any) => api.post("/secretaries/appointments", data),
  respondToAppointment: (id: string, response: any) =>
    api.post(`/secretaries/appointments/${id}/respond`, response),
  deleteAppointment: (id: string) => api.delete(`/secretaries/appointments/${id}`),
};

export const userApi = {
  getProfile: () => api.get("/users/profile"),
  updateProfile: (data: any) => api.patch("/users/profile", data),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.post("/users/profile/change-password", data),
};

export const chatbotApi = {
  sendMessage: (message: string) => api.post("/chatbot/message", { message }),
};