export interface User {
  id: string;
  email: string;
  role: "PATIENT" | "DOCTOR" | "SECRETARY";
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface LoginResponse {
  access_token: string;
  redirect: string;
  user: User;
}

export interface RegisterData {
  email: string;
  password: string;
  role: "PATIENT" | "DOCTOR" | "SECRETARY";
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface Appointment {
  id: string;
  date: string;
  reason?: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
  doctor?: {
    id: string;
    name: string;
    specialty?: string;
  };
}

export interface MedicalRecord {
  general: {
    bloodType?: string;
    allergies?: string;
    chronicDiseases?: string;
    currentMedications?: string;
  };
  diseases: Array<{
    name: string;
    diagnosedAt?: string;
    isChronic: boolean;
    description?: string;
  }>;
  treatments: Array<{
    medication: string;
    dosage?: string;
    startDate: string;
    endDate?: string;
    description?: string;
  }>;
}