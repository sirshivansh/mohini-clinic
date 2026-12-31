import mongoose, { Schema, type Model } from 'mongoose';
import type {
  AppointmentStatus,
  BookingSource,
  ConsultationType,
  FamilyRelation,
  Gender,
  PaymentMethod,
  PaymentStatus,
  UserRole,
} from '@/types/portal';
import type { SessionKey, SymptomChipId } from '@/types';

export interface UserDoc {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  phoneNormalized?: string;
  passwordHash: string;
  role: UserRole;
  consultationFee?: number;
  createdAt: Date;
}

export interface FamilyMemberDoc {
  _id: string;
  phoneNormalized: string;
  ownerUserId?: string;
  name: string;
  relation: FamilyRelation;
  age?: string;
  gender?: Gender;
  createdAt: Date;
}

export interface AppointmentDoc {
  _id: string;
  refId: string;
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
  createdAt: Date;
  updatedAt: Date;
}

export interface ParchaAttachmentDoc {
  _id: string;
  appointmentId: string;
  phoneNormalized?: string;
  label: string;
  mimeType: string;
  dataUrl: string;
  sizeKb: number;
  uploadedAt: Date;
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
    email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    phoneNormalized: { type: String, unique: true, sparse: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['patient', 'doctor'], default: 'patient' },
    consultationFee: { type: Number },
  },
  { timestamps: true }
);

const FamilyMemberSchema = new Schema<FamilyMemberDoc>(
  {
    _id: { type: String, required: true },
    phoneNormalized: { type: String, required: true, index: true, trim: true },
    ownerUserId: { type: String, index: true },
    name: { type: String, required: true, trim: true },
    relation: {
      type: String,
      enum: ['SELF', 'SPOUSE', 'CHILD', 'PARENT', 'OTHER'],
      default: 'OTHER',
    },
    age: { type: String, trim: true },
    gender: { type: String, enum: ['F', 'M', 'OTHER'] },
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
    phoneNormalized: { type: String, trim: true, index: true },
    familyMemberId: { type: String },
    familyMemberName: { type: String, trim: true },
    familyRelation: {
      type: String,
      enum: ['SELF', 'SPOUSE', 'CHILD', 'PARENT', 'OTHER'],
    },
    age: { type: String, trim: true },
    dateISO: { type: String, required: true, index: true },
    session: { type: String, enum: ['morning', 'evening'], required: true },
    consultationType: {
      type: String,
      enum: ['IN_CLINIC', 'ONLINE_VIDEO'],
      default: 'IN_CLINIC',
    },
    bookingSource: {
      type: String,
      enum: ['ONLINE', 'WALK_IN'],
      default: 'ONLINE',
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
      enum: ['CASH', 'UPI', 'PAY_AT_CLINIC', 'RAZORPAY'],
    },
    utrNumber: { type: String, trim: true },
    paymentId: { type: String },
    razorpayOrderId: { type: String },
    meetingLink: { type: String },
    followUpDate: { type: String, index: true },
    followUpRemindedAt: { type: String },
  },
  { timestamps: true }
);

const ParchaAttachmentSchema = new Schema<ParchaAttachmentDoc>(
  {
    _id: { type: String, required: true },
    appointmentId: { type: String, required: true, index: true },
    phoneNormalized: { type: String, index: true, trim: true },
    label: { type: String, default: 'Prescription / Parcha', trim: true },
    mimeType: { type: String, required: true },
    dataUrl: { type: String, required: true },
    sizeKb: { type: Number, required: true },
    uploadedAt: { type: Date, default: () => new Date() },
  },
  { timestamps: false }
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

export const FamilyMemberModel: Model<FamilyMemberDoc> =
  (mongoose.models.FamilyMember as Model<FamilyMemberDoc>) ||
  mongoose.model<FamilyMemberDoc>('FamilyMember', FamilyMemberSchema);

export const AppointmentModel: Model<AppointmentDoc> =
  (mongoose.models.Appointment as Model<AppointmentDoc>) ||
  mongoose.model<AppointmentDoc>('Appointment', AppointmentSchema);

export const ParchaAttachmentModel: Model<ParchaAttachmentDoc> =
  (mongoose.models.ParchaAttachment as Model<ParchaAttachmentDoc>) ||
  mongoose.model<ParchaAttachmentDoc>('ParchaAttachment', ParchaAttachmentSchema);

export const MessageModel: Model<MessageDoc> =
  (mongoose.models.Message as Model<MessageDoc>) ||
  mongoose.model<MessageDoc>('Message', MessageSchema);
