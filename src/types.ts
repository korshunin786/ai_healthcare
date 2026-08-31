export type TriageLevel = "mild" | "urgent" | "critical";

export type ChannelType = "website" | "whatsapp" | "facebook";

export interface Message {
  id: string;
  sender: "patient" | "agent" | "system";
  content: string;
  timestamp: string;
  triageData?: TriageResult;
  quickReplies?: string[];
  isEmergencyAlert?: boolean;
}

export interface TriageResult {
  reply?: string;
  isEmergency: boolean;
  triageLevel: TriageLevel;
  confidenceScore?: number;
  followUpQuestions?: string[];
  redFlags?: string[];
  suggestedSpecialty: string;
  clinicalSummary: string;
  differentialDiagnosis?: string[];
  selfCareAdvice?: string;
  readyForBooking: boolean;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  title: string;
  rating: number;
  reviewsCount: number;
  availableDays: string[];
  slots: string[];
  avatar: string;
  room: string;
  telehealthAvailable: boolean;
}

export interface Appointment {
  id: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  patientAge?: number;
  gender?: string;
  triageLevel: TriageLevel;
  chiefComplaint: string;
  clinicalSummary: string;
  specialty: string;
  doctorName: string;
  date: string;
  time: string;
  status: "confirmed" | "checked-in" | "completed" | "cancelled";
  channel: ChannelType;
  qrCode: string;
  createdAt: string;
}

export interface NotificationLog {
  id: string;
  appointmentId: string;
  type: "sms" | "email" | "whatsapp";
  recipient: string;
  subject?: string;
  message: string;
  timestamp: string;
  status: "delivered" | "sent";
}

export interface ClinicStats {
  totalTriaged: number;
  mildCasesFiltered: number;
  urgentFastTracked: number;
  emergenciesRedirected: number;
  avgWaitTimeReduction: string;
  clinicCapacityRelief: string;
}
