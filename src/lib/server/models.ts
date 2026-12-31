import mongoose, { Schema, type Model } from 'mongoose';
import type {
  AppointmentStatus,
  ConsultationType,
  PaymentMethod,
  PaymentStatus,
  UserRole,
} from '@/types/portal';
import type { SessionKey, SymptomChipId } from '@/types';

export interface UserDoc {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  role: UserRole;
  consultationFee?: number;
  createdAt: Date;
}

export interface AppointmentDoc {
  _id: string;
  refId: string;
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
  createdAt: Date;
  updatedAt: Date;
}

export interface MessageDoc {
  _id: string;
  appointmentId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  createdAt: Date;
}

const UserSchema = new Schema<UserDoc>(
  {
    _id: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['patient', 'doctor'], default: 'patient' },
    consultationFee: { type: Number },
  },
  { timestamps: true }
);

const AppointmentSchema = new Schema<AppointmentDoc>(
  {
    _id: { type: String, required: true },
    refId: { type: String, required: true, unique: true },
    userId: { type: String, required: true, index: true },
    patientName: { type: String, required: true, trim: true },
    patientPhone: { type: String, trim: true },
    age: { type: String, trim: true },
    dateISO: { type: String, required: true, index: true },
    session: { type: String, enum: ['morning', 'evening'], required: true },
    consultationType: {
      type: String,
      enum: ['IN_CLINIC', 'ONLINE_VIDEO'],
      default: 'IN_CLINIC',
    },
    symptoms: { type: [String], default: [] },
    notes: { type: String, trim: true },
    doctorNotes: { type: String, trim: true },
    status: {
      type: String,
      enum: ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'],
      default: 'PENDING',
    },
    fee: { type: Number, required: true, default: 300 },
    paymentStatus: {
      type: String,
      enum: ['UNPAID', 'PAY_AT_CLINIC', 'UPI_SUBMITTED', 'PAID'],
      default: 'UNPAID',
    },
    paymentMethod: {
      type: String,
      enum: ['UPI', 'PAY_AT_CLINIC', 'RAZORPAY'],
    },
    utrNumber: { type: String, trim: true },
    paymentId: { type: String },
    razorpayOrderId: { type: String },
    meetingLink: { type: String },
  },
  { timestamps: true }
);

const MessageSchema = new Schema<MessageDoc>(
  {
    _id: { type: String, required: true },
    appointmentId: { type: String, required: true, index: true },
    senderId: { type: String, required: true },
    senderName: { type: String, required: true },
    senderRole: { type: String, enum: ['patient', 'doctor'], required: true },
    text: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export const UserModel: Model<UserDoc> =
  (mongoose.models.User as Model<UserDoc>) ||
  mongoose.model<UserDoc>('User', UserSchema);

export const AppointmentModel: Model<AppointmentDoc> =
  (mongoose.models.Appointment as Model<AppointmentDoc>) ||
  mongoose.model<AppointmentDoc>('Appointment', AppointmentSchema);

export const MessageModel: Model<MessageDoc> =
  (mongoose.models.Message as Model<MessageDoc>) ||
  mongoose.model<MessageDoc>('Message', MessageSchema);
