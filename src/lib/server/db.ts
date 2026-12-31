import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import type {
  AppointmentStatus,
  ChatMessage,
  ConsultationType,
  PaymentMethod,
  PaymentStatus,
  PortalAppointment,
  PublicUser,
  UserRole,
} from '@/types/portal';
import type { SessionKey, SymptomChipId } from '@/types';
import { getIstDateISO } from '@/lib/ist-time';
import { hashPassword } from './auth';
import { getEnv } from './env';
import { AppointmentModel, MessageModel, UserModel } from './models';

interface StoredUser extends PublicUser {
  passwordHash: string;
}

interface LocalDbShape {
  users: StoredUser[];
  appointments: PortalAppointment[];
  messages: ChatMessage[];
  seeded: boolean;
}

declare global {
  // eslint-disable-next-line no-var
  var __mohiniLocalDb: LocalDbShape | undefined;
  // eslint-disable-next-line no-var
  var __mohiniMongoPromise: Promise<typeof mongoose | null> | undefined;
}

const LOCAL_DB_FILE = path.join(process.cwd(), '.data', 'mohini-db.json');

function toPublicUser(u: StoredUser): PublicUser {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    consultationFee: u.consultationFee,
    createdAt: u.createdAt,
  };
}

function makeSeedId(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(6).toString('hex')}`;
}

export function buildMeetingLink(refId: string): string {
  const safe = refId.replace(/[^A-Z0-9-]/gi, '');
  return `https://meet.jit.si/MohiniClinic-${safe}`;
}

function readLocalFile(): LocalDbShape | null {
  try {
    if (!fs.existsSync(LOCAL_DB_FILE)) return null;
    const raw = fs.readFileSync(LOCAL_DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LocalDbShape>;
    if (
      Array.isArray(parsed.users) &&
      Array.isArray(parsed.appointments) &&
      Array.isArray(parsed.messages)
    ) {
      return {
        users: parsed.users,
        appointments: parsed.appointments,
        messages: parsed.messages,
        seeded: Boolean(parsed.seeded),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function writeLocalFile(db: LocalDbShape): void {
  try {
    const dir = path.dirname(LOCAL_DB_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(LOCAL_DB_FILE, JSON.stringify(db, null, 2), 'utf8');
  } catch {
    // Vercel / read-only filesystem — fall back safely to globalThis memory
  }
}

async function getLocalDb(): Promise<LocalDbShape> {
  if (!globalThis.__mohiniLocalDb) {
    globalThis.__mohiniLocalDb = readLocalFile() ?? {
      users: [],
      appointments: [],
      messages: [],
      seeded: false,
    };
  }

  const db = globalThis.__mohiniLocalDb;
  if (!db.seeded) {
    const env = getEnv();
    const nowIso = new Date().toISOString();
    const doctorHash = await hashPassword('mohini123');
    const patientHash = await hashPassword('patient123');

    const doctorId = 'user-doctor-sangita';
    const patientId = 'user-patient-sunita';

    if (!db.users.some((u) => u.email === 'doctor@mohiniclinic.in')) {
      db.users.push({
        id: doctorId,
        name: 'Dr. Sangita Mishra',
        email: 'doctor@mohiniclinic.in',
        phone: '+91 96486 56667',
        passwordHash: doctorHash,
        role: 'doctor',
        consultationFee: env.defaultConsultationFee,
        createdAt: nowIso,
      });
    }

    if (!db.users.some((u) => u.email === 'patient@mohiniclinic.in')) {
      db.users.push({
        id: patientId,
        name: 'Sunita Devi',
        email: 'patient@mohiniclinic.in',
        phone: '+91 98765 43210',
        passwordHash: patientHash,
        role: 'patient',
        createdAt: nowIso,
      });
    }

    if (db.appointments.length === 0) {
      const todayISO = getIstDateISO(0);
      const tomorrowISO = getIstDateISO(1);
      const sampleId1 = 'appt-demo-001';
      const sampleRef1 = 'MC-28MN';
      db.appointments.push(
        {
          id: sampleId1,
          refId: sampleRef1,
          userId: patientId,
          patientName: 'Sunita Devi',
          patientPhone: '+91 98765 43210',
          age: '34',
          dateISO: todayISO,
          session: 'evening',
          consultationType: 'ONLINE_VIDEO',
          symptoms: ['womens_health', 'ayurvedic_care'],
          notes: 'Follow-up consultation for routine wellness guidance.',
          status: 'CONFIRMED',
          fee: env.defaultConsultationFee,
          paymentStatus: 'PAID',
          paymentId: 'pay_demo_verified01',
          meetingLink: buildMeetingLink(sampleRef1),
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        {
          id: 'appt-demo-002',
          refId: 'MC-20JN',
          userId: patientId,
          patientName: 'Ramesh Verma',
          patientPhone: '+91 99123 45678',
          age: '48',
          dateISO: tomorrowISO,
          session: 'morning',
          consultationType: 'IN_CLINIC',
          symptoms: ['general_medicine', 'bp_sugar'],
          notes: 'Routine BP & sugar checkup.',
          status: 'PENDING',
          fee: env.defaultConsultationFee,
          paymentStatus: 'UNPAID',
          createdAt: nowIso,
          updatedAt: nowIso,
        }
      );

      db.messages.push({
        id: 'msg-demo-001',
        appointmentId: sampleId1,
        senderId: doctorId,
        senderName: 'Dr. Sangita Mishra',
        senderRole: 'doctor',
        text: 'Namaste Sunita ji! Please keep your previous prescription handy when joining the evening video call.',
        createdAt: nowIso,
      });
    }

    db.seeded = true;
    writeLocalFile(db);
  }

  return db;
}

async function getMongo(): Promise<typeof mongoose | null> {
  const { mongoUri } = getEnv();
  if (!mongoUri) return null;

  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (!globalThis.__mohiniMongoPromise) {
    globalThis.__mohiniMongoPromise = mongoose
      .connect(mongoUri, { bufferCommands: false, serverSelectionTimeoutMS: 5000 })
      .then(async (conn) => {
        // Seed doctor account once if no doctor exists in fresh Atlas DB
        const existingDoctor = await UserModel.findOne({ role: 'doctor' }).lean();
        if (!existingDoctor) {
          const env = getEnv();
          const doctorHash = await hashPassword('mohini123');
          await UserModel.create({
            _id: 'user-doctor-sangita',
            name: 'Dr. Sangita Mishra',
            email: 'doctor@mohiniclinic.in',
            phone: '+91 96486 56667',
            passwordHash: doctorHash,
            role: 'doctor',
            consultationFee: env.defaultConsultationFee,
          });
        }
        return conn;
      })
      .catch(() => {
        globalThis.__mohiniMongoPromise = undefined;
        return null;
      });
  }

  return globalThis.__mohiniMongoPromise;
}

export async function getStorageMode(): Promise<'mongodb' | 'offline'> {
  const mongo = await getMongo();
  return mongo ? 'mongodb' : 'offline';
}

/* ==================== USERS ==================== */

export async function findUserByEmail(email: string): Promise<StoredUser | null> {
  const normalized = email.trim().toLowerCase();
  const mongo = await getMongo();
  if (mongo) {
    const doc = await UserModel.findOne({ email: normalized }).lean();
    if (!doc) return null;
    return {
      id: doc._id,
      name: doc.name,
      email: doc.email,
      phone: doc.phone,
      passwordHash: doc.passwordHash,
      role: doc.role,
      consultationFee: doc.consultationFee,
      createdAt: new Date(doc.createdAt).toISOString(),
    };
  }
  const db = await getLocalDb();
  return db.users.find((u) => u.email.toLowerCase() === normalized) ?? null;
}

export async function findUserById(id: string): Promise<PublicUser | null> {
  const mongo = await getMongo();
  if (mongo) {
    const doc = await UserModel.findById(id).lean();
    if (!doc) return null;
    return {
      id: doc._id,
      name: doc.name,
      email: doc.email,
      phone: doc.phone,
      role: doc.role,
      consultationFee: doc.consultationFee,
      createdAt: new Date(doc.createdAt).toISOString(),
    };
  }
  const db = await getLocalDb();
  const found = db.users.find((u) => u.id === id);
  return found ? toPublicUser(found) : null;
}

export async function createUser(input: {
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  role?: UserRole;
}): Promise<PublicUser> {
  const id = makeSeedId('user');
  const nowIso = new Date().toISOString();
  const normalizedEmail = input.email.trim().toLowerCase();
  const role: UserRole = input.role ?? 'patient';

  const mongo = await getMongo();
  if (mongo) {
    const doc = await UserModel.create({
      _id: id,
      name: input.name.trim(),
      email: normalizedEmail,
      phone: input.phone?.trim() || undefined,
      passwordHash: input.passwordHash,
      role,
    });
    return {
      id: doc._id,
      name: doc.name,
      email: doc.email,
      phone: doc.phone,
      role: doc.role,
      consultationFee: doc.consultationFee,
      createdAt: new Date(doc.createdAt).toISOString(),
    };
  }

  const db = await getLocalDb();
  const created: StoredUser = {
    id,
    name: input.name.trim(),
    email: normalizedEmail,
    phone: input.phone?.trim() || undefined,
    passwordHash: input.passwordHash,
    role,
    createdAt: nowIso,
  };
  db.users.push(created);
  writeLocalFile(db);
  return toPublicUser(created);
}

export async function getDoctorFee(): Promise<number> {
  const env = getEnv();
  const mongo = await getMongo();
  if (mongo) {
    const doc = await UserModel.findOne({ role: 'doctor' }).lean();
    return typeof doc?.consultationFee === 'number'
      ? doc.consultationFee
      : env.defaultConsultationFee;
  }
  const db = await getLocalDb();
  const doc = db.users.find((u) => u.role === 'doctor');
  return typeof doc?.consultationFee === 'number'
    ? doc.consultationFee
    : env.defaultConsultationFee;
}

export async function updateDoctorFee(doctorId: string, fee: number): Promise<number> {
  const safe = Math.max(0, Math.min(10000, Math.round(fee)));
  const mongo = await getMongo();
  if (mongo) {
    await UserModel.findByIdAndUpdate(doctorId, { consultationFee: safe });
    return safe;
  }
  const db = await getLocalDb();
  const doc = db.users.find((u) => u.id === doctorId);
  if (doc) {
    doc.consultationFee = safe;
    writeLocalFile(db);
  }
  return safe;
}

/* ==================== APPOINTMENTS ==================== */

export async function listAppointments(
  role: UserRole,
  userId: string
): Promise<PortalAppointment[]> {
  const mongo = await getMongo();
  if (mongo) {
    const query = role === 'doctor' ? {} : { userId };
    const docs = await AppointmentModel.find(query)
      .sort({ dateISO: 1, createdAt: -1 })
      .lean();
    return docs.map((d) => ({
      id: d._id,
      refId: d.refId,
      userId: d.userId,
      patientName: d.patientName,
      patientPhone: d.patientPhone,
      age: d.age,
      dateISO: d.dateISO,
      session: d.session,
      consultationType: d.consultationType,
      symptoms: d.symptoms,
      notes: d.notes,
      doctorNotes: d.doctorNotes,
      status: d.status,
      fee: d.fee,
      paymentStatus: d.paymentStatus,
      paymentMethod: d.paymentMethod,
      utrNumber: d.utrNumber,
      paymentId: d.paymentId,
      razorpayOrderId: d.razorpayOrderId,
      meetingLink: d.meetingLink,
      createdAt: new Date(d.createdAt).toISOString(),
      updatedAt: new Date(d.updatedAt).toISOString(),
    }));
  }

  const db = await getLocalDb();
  const list =
    role === 'doctor'
      ? db.appointments
      : db.appointments.filter((a) => a.userId === userId);
  return [...list].sort((a, b) => {
    const d = a.dateISO.localeCompare(b.dateISO);
    if (d !== 0) return d;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export async function findAppointmentById(
  id: string
): Promise<PortalAppointment | null> {
  const mongo = await getMongo();
  if (mongo) {
    const d = await AppointmentModel.findById(id).lean();
    if (!d) return null;
    return {
      id: d._id,
      refId: d.refId,
      userId: d.userId,
      patientName: d.patientName,
      patientPhone: d.patientPhone,
      age: d.age,
      dateISO: d.dateISO,
      session: d.session,
      consultationType: d.consultationType,
      symptoms: d.symptoms,
      notes: d.notes,
      doctorNotes: d.doctorNotes,
      status: d.status,
      fee: d.fee,
      paymentStatus: d.paymentStatus,
      paymentMethod: d.paymentMethod,
      utrNumber: d.utrNumber,
      paymentId: d.paymentId,
      razorpayOrderId: d.razorpayOrderId,
      meetingLink: d.meetingLink,
      createdAt: new Date(d.createdAt).toISOString(),
      updatedAt: new Date(d.updatedAt).toISOString(),
    };
  }
  const db = await getLocalDb();
  return db.appointments.find((a) => a.id === id) ?? null;
}

export async function createAppointment(input: {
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
  fee: number;
}): Promise<PortalAppointment> {
  const id = makeSeedId('appt');
  const nowIso = new Date().toISOString();
  const meetingLink =
    input.consultationType === 'ONLINE_VIDEO'
      ? buildMeetingLink(input.refId)
      : undefined;

  const mongo = await getMongo();
  if (mongo) {
    const d = await AppointmentModel.create({
      _id: id,
      refId: input.refId,
      userId: input.userId,
      patientName: input.patientName.trim(),
      patientPhone: input.patientPhone?.trim() || undefined,
      age: input.age?.trim() || undefined,
      dateISO: input.dateISO,
      session: input.session,
      consultationType: input.consultationType,
      symptoms: input.symptoms,
      notes: input.notes?.trim() || undefined,
      status: 'PENDING',
      fee: input.fee,
      paymentStatus: 'UNPAID',
      meetingLink,
    });
    return {
      id: d._id,
      refId: d.refId,
      userId: d.userId,
      patientName: d.patientName,
      patientPhone: d.patientPhone,
      age: d.age,
      dateISO: d.dateISO,
      session: d.session,
      consultationType: d.consultationType,
      symptoms: d.symptoms,
      notes: d.notes,
      doctorNotes: d.doctorNotes,
      status: d.status,
      fee: d.fee,
      paymentStatus: d.paymentStatus,
      paymentMethod: d.paymentMethod,
      utrNumber: d.utrNumber,
      paymentId: d.paymentId,
      razorpayOrderId: d.razorpayOrderId,
      meetingLink: d.meetingLink,
      createdAt: new Date(d.createdAt).toISOString(),
      updatedAt: new Date(d.updatedAt).toISOString(),
    };
  }

  const db = await getLocalDb();
  const record: PortalAppointment = {
    id,
    refId: input.refId,
    userId: input.userId,
    patientName: input.patientName.trim(),
    patientPhone: input.patientPhone?.trim() || undefined,
    age: input.age?.trim() || undefined,
    dateISO: input.dateISO,
    session: input.session,
    consultationType: input.consultationType,
    symptoms: input.symptoms,
    notes: input.notes?.trim() || undefined,
    status: 'PENDING',
    fee: input.fee,
    paymentStatus: 'UNPAID',
    meetingLink,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  db.appointments.unshift(record);
  writeLocalFile(db);
  return record;
}

export async function updateAppointment(
  id: string,
  patch: Partial<{
    status: AppointmentStatus;
    doctorNotes: string;
    paymentStatus: PaymentStatus;
    paymentMethod: PaymentMethod;
    utrNumber: string;
    paymentId: string;
    razorpayOrderId: string;
    meetingLink: string;
  }>
): Promise<PortalAppointment | null> {
  const nowIso = new Date().toISOString();
  const mongo = await getMongo();
  if (mongo) {
    const d = await AppointmentModel.findByIdAndUpdate(
      id,
      { $set: patch },
      { new: true }
    ).lean();
    if (!d) return null;
    return {
      id: d._id,
      refId: d.refId,
      userId: d.userId,
      patientName: d.patientName,
      patientPhone: d.patientPhone,
      age: d.age,
      dateISO: d.dateISO,
      session: d.session,
      consultationType: d.consultationType,
      symptoms: d.symptoms,
      notes: d.notes,
      doctorNotes: d.doctorNotes,
      status: d.status,
      fee: d.fee,
      paymentStatus: d.paymentStatus,
      paymentMethod: d.paymentMethod,
      utrNumber: d.utrNumber,
      paymentId: d.paymentId,
      razorpayOrderId: d.razorpayOrderId,
      meetingLink: d.meetingLink,
      createdAt: new Date(d.createdAt).toISOString(),
      updatedAt: new Date(d.updatedAt).toISOString(),
    };
  }

  const db = await getLocalDb();
  const item = db.appointments.find((a) => a.id === id);
  if (!item) return null;
  Object.assign(item, patch, { updatedAt: nowIso });
  writeLocalFile(db);
  return item;
}

/* ==================== MESSAGES ==================== */

export async function listMessages(appointmentId: string): Promise<ChatMessage[]> {
  const mongo = await getMongo();
  if (mongo) {
    const docs = await MessageModel.find({ appointmentId })
      .sort({ createdAt: 1 })
      .lean();
    return docs.map((d) => ({
      id: d._id,
      appointmentId: d.appointmentId,
      senderId: d.senderId,
      senderName: d.senderName,
      senderRole: d.senderRole,
      text: d.text,
      createdAt: new Date(d.createdAt).toISOString(),
    }));
  }

  const db = await getLocalDb();
  return db.messages
    .filter((m) => m.appointmentId === appointmentId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function addMessage(input: {
  appointmentId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
}): Promise<ChatMessage> {
  const id = makeSeedId('msg');
  const nowIso = new Date().toISOString();

  const mongo = await getMongo();
  if (mongo) {
    const d = await MessageModel.create({
      _id: id,
      appointmentId: input.appointmentId,
      senderId: input.senderId,
      senderName: input.senderName,
      senderRole: input.senderRole,
      text: input.text.trim(),
    });
    return {
      id: d._id,
      appointmentId: d.appointmentId,
      senderId: d.senderId,
      senderName: d.senderName,
      senderRole: d.senderRole,
      text: d.text,
      createdAt: new Date(d.createdAt).toISOString(),
    };
  }

  const db = await getLocalDb();
  const msg: ChatMessage = {
    id,
    appointmentId: input.appointmentId,
    senderId: input.senderId,
    senderName: input.senderName,
    senderRole: input.senderRole,
    text: input.text.trim(),
    createdAt: nowIso,
  };
  db.messages.push(msg);
  writeLocalFile(db);
  return msg;
}
