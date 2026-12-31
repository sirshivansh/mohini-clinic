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

export type PaymentMethod = 'CASH' | 'UPI' | 'PAY_AT_CLINIC' | 'RAZORPAY';

export type ConsultationType = 'IN_CLINIC' | 'ONLINE_VIDEO';

export type BookingSource = 'ONLINE' | 'WALK_IN';

export type FamilyRelation = 'SELF' | 'SPOUSE' | 'CHILD' | 'PARENT' | 'OTHER';

export type Gender = 'F' | 'M' | 'OTHER';

export interface PublicUser {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  phoneNormalized?: string;
  role: UserRole;
  consultationFee?: number;
  createdAt: string;
}

export interface FamilyMember {
  id: string;
  phoneNormalized: string;
  ownerUserId?: string;
  name: string;
  relation: FamilyRelation;
  age?: string;
  gender?: Gender;
  createdAt: string;
}

export interface PortalAppointment {
  id: string;
  refId: string; // MC-XXXX
  userId: string;
  patientName: string;
  patientPhone?: string;
  phoneNormalized?: string;
  familyMemberId?: string;
  familyMemberName?: string;
  familyRelation?: FamilyRelation;
  age?: string;
  dateISO: string;
  session: SessionKey;
  consultationType: ConsultationType;
  bookingSource: BookingSource;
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
  followUpDate?: string;
  followUpRemindedAt?: string;
  visitNumber?: number;
  parchaCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ParchaAttachmentMeta {
  id: string;
  appointmentId: string;
  phoneNormalized?: string;
  label: string;
  mimeType: string;
  sizeKb: number;
  uploadedAt: string;
}

export interface ParchaAttachment extends ParchaAttachmentMeta {
  dataUrl: string;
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

export interface PatientDirectoryEntry {
  key: string; // phoneNormalized or userId fallback
  phoneNormalized?: string;
  primaryName: string;
  totalVisits: number; // non-cancelled visits
  lastVisitDate?: string;
  totalPaidAmount: number;
  familyMembers: FamilyMember[];
  appointments: PortalAppointment[];
}

export interface PhoneLookupResult {
  found: boolean;
  phoneNormalized: string;
  primaryName?: string;
  priorVisits: number;
  lastVisitDate?: string;
  familyMembers: FamilyMember[];
}
