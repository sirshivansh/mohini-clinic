import type { SessionKey, SymptomChipId } from './index';

export type UserRole = 'patient' | 'doctor';

export type AppointmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'CANCELLED';

export type PaymentStatus =
  | 'UNPAID'
  | 'PAY_AT_CLINIC'
  | 'UPI_SUBMITTED'
  | 'PAID';

export type PaymentMethod = 'UPI' | 'PAY_AT_CLINIC' | 'RAZORPAY';

export type ConsultationType = 'IN_CLINIC' | 'ONLINE_VIDEO';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  consultationFee?: number;
  createdAt: string;
}

export interface PortalAppointment {
  id: string;
  refId: string; // MC-XXXX
  userId: string;
  patientName: string;
  patientPhone?: string;
  age?: string;
  dateISO: string;
  session: SessionKey;
  consultationType: ConsultationType;
  symptoms: SymptomChipId[];
  notes?: string;
  doctorNotes?: string;
  status: AppointmentStatus;
  fee: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  utrNumber?: string;
  paymentId?: string;
  razorpayOrderId?: string;
  meetingLink?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  appointmentId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  createdAt: string;
}
