import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import type {
  AppointmentStatus,
  BookingSource,
  ChatMessage,
  ConsultationType,
  FamilyMember,
  FamilyRelation,
  Gender,
  ParchaAttachment,
  ParchaAttachmentMeta,
  PatientDirectoryEntry,
  PaymentMethod,
  PaymentStatus,
  PhoneLookupResult,
  PortalAppointment,
  PublicUser,
  UserRole,
} from '@/types/portal';
import type { SessionKey, SymptomChipId } from '@/types';
import { getIstDateISO } from '@/lib/ist-time';
import { normalizeIndianPhone } from '@/lib/phone';
import { hashPassword } from './auth';
import { getEnv } from './env';
import {
  AppointmentModel,
  FamilyMemberModel,
  MessageModel,
  ParchaAttachmentModel,
  UserModel,
} from './models';

interface StoredUser extends PublicUser {
  passwordHash: string;
}

interface LocalDbShape {
  users: StoredUser[];
  familyMembers: FamilyMember[];
  appointments: PortalAppointment[];
  parchas: ParchaAttachment[];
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
    phoneNormalized: u.phoneNormalized,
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
        familyMembers: Array.isArray(parsed.familyMembers) ? parsed.familyMembers : [],
        appointments: parsed.appointments,
        parchas: Array.isArray(parsed.parchas) ? parsed.parchas : [],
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
      familyMembers: [],
      appointments: [],
      parchas: [],
      messages: [],
      seeded: false,
    };
  }

  const db = globalThis.__mohiniLocalDb;
  if (!db.seeded) {
    const env = getEnv();
    const nowIso = new Date().toISOString();
    const doctorHash = await hashPassword(env.doctorPassword);
    const patientHash = await hashPassword('patient123');

    const doctorId = 'user-doctor-sangita';
    const patientId = 'user-patient-sunita';
    const sunitaPhone = '9876543210';
    const rameshPhone = '9912345678';

    if (!db.users.some((u) => u.email === env.doctorEmail)) {
      db.users.push({
        id: doctorId,
        name: 'Dr. Sangita Mishra',
        email: env.doctorEmail,
        phone: '+91 96486 56667',
        phoneNormalized: '9648656667',
        passwordHash: doctorHash,
        role: 'doctor',
        consultationFee: env.defaultConsultationFee,
        createdAt: nowIso,
      });
    }

    if (!db.users.some((u) => u.phoneNormalized === sunitaPhone)) {
      db.users.push({
        id: patientId,
        name: 'Sunita Devi',
        email: 'patient@mohiniclinic.in',
        phone: '+91 98765 43210',
        phoneNormalized: sunitaPhone,
        passwordHash: patientHash,
        role: 'patient',
        createdAt: nowIso,
      });
    }

    if (db.familyMembers.length === 0) {
      db.familyMembers.push(
        {
          id: 'fam-sunita-self',
          phoneNormalized: sunitaPhone,
          ownerUserId: patientId,
          name: 'Sunita Devi',
          relation: 'SELF',
          age: '34',
          gender: 'F',
          createdAt: nowIso,
        },
        {
          id: 'fam-sunita-child',
          phoneNormalized: sunitaPhone,
          ownerUserId: patientId,
          name: 'Aarav Mishra',
          relation: 'CHILD',
          age: '6',
          gender: 'M',
          createdAt: nowIso,
        }
      );
    }

    if (db.appointments.length === 0) {
      const todayISO = getIstDateISO(0);
      const sevenDaysAgoISO = getIstDateISO(-7);
      const tomorrowISO = getIstDateISO(1);
      const sampleId1 = 'appt-demo-001';
      const sampleRef1 = 'MC-28MN';

      db.appointments.push(
        {
          id: 'appt-demo-000',
          refId: 'MC-11AA',
          userId: patientId,
          patientName: 'Sunita Devi',
          patientPhone: '+91 98765 43210',
          phoneNormalized: sunitaPhone,
          familyMemberId: 'fam-sunita-self',
          familyMemberName: 'Sunita Devi',
          familyRelation: 'SELF',
          age: '34',
          dateISO: sevenDaysAgoISO,
          session: 'morning',
          consultationType: 'IN_CLINIC',
          bookingSource: 'WALK_IN',
          symptoms: ['womens_health', 'ayurvedic_care'],
          notes: 'Initial walk-in consultation for routine checkup.',
          doctorNotes: 'Prescribed Ayurvedic tonic & rest. Revisit in 7 days.',
          status: 'COMPLETED',
          fee: 300,
          paymentStatus: 'PAID',
          paymentMethod: 'CASH',
          followUpDate: todayISO,
          createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
          updatedAt: new Date(Date.now() - 7 * 86400000).toISOString(),
        },
        {
          id: sampleId1,
          refId: sampleRef1,
          userId: patientId,
          patientName: 'Aarav Mishra',
          patientPhone: '+91 98765 43210',
          phoneNormalized: sunitaPhone,
          familyMemberId: 'fam-sunita-child',
          familyMemberName: 'Aarav Mishra',
          familyRelation: 'CHILD',
          age: '6',
          dateISO: todayISO,
          session: 'evening',
          consultationType: 'ONLINE_VIDEO',
          bookingSource: 'ONLINE',
          symptoms: ['child_health', 'fever'],
          notes: 'Mild seasonal cough since yesterday.',
          status: 'CONFIRMED',
          fee: env.defaultConsultationFee,
          paymentStatus: 'PAID',
          paymentMethod: 'UPI',
          paymentId: 'pay_demo_verified01',
          meetingLink: buildMeetingLink(sampleRef1),
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        {
          id: 'appt-demo-002',
          refId: 'MC-20JN',
          userId: `walkin-${rameshPhone}`,
          patientName: 'Ramesh Verma',
          patientPhone: '+91 99123 45678',
          phoneNormalized: rameshPhone,
          age: '48',
          dateISO: tomorrowISO,
          session: 'morning',
          consultationType: 'IN_CLINIC',
          bookingSource: 'WALK_IN',
          symptoms: ['general_medicine', 'bp_sugar'],
          notes: 'Routine BP & sugar checkup.',
          status: 'COMPLETED',
          fee: 200,
          paymentStatus: 'PAID',
          paymentMethod: 'UPI',
          followUpDate: getIstDateISO(15),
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
        text: 'Namaste Sunita ji! Please keep Aarav’s previous syrup name handy for the evening call.',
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
        const existingDoctor = await UserModel.findOne({ role: 'doctor' }).lean();
        if (!existingDoctor) {
          const env = getEnv();
          const doctorHash = await hashPassword(env.doctorPassword);
          await UserModel.create({
            _id: 'user-doctor-sangita',
            name: 'Dr. Sangita Mishra',
            email: env.doctorEmail,
            phone: '+91 96486 56667',
            phoneNormalized: '9648656667',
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

function mapUserDoc(doc: {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  phoneNormalized?: string;
  passwordHash: string;
  role: UserRole;
  consultationFee?: number;
  createdAt: Date;
}): StoredUser {
  return {
    id: doc._id,
    name: doc.name,
    email: doc.email,
    phone: doc.phone,
    phoneNormalized: doc.phoneNormalized,
    passwordHash: doc.passwordHash,
    role: doc.role,
    consultationFee: doc.consultationFee,
    createdAt: new Date(doc.createdAt).toISOString(),
  };
}

export async function findUserByIdentifier(
  identifier: string
): Promise<StoredUser | null> {
  const trimmed = identifier.trim();
  const isEmail = trimmed.includes('@');
  const normEmail = trimmed.toLowerCase();
  const normPhone = normalizeIndianPhone(trimmed);

  const mongo = await getMongo();
  if (mongo) {
    const doc = isEmail
      ? await UserModel.findOne({ email: normEmail }).lean()
      : await UserModel.findOne({ phoneNormalized: normPhone }).lean();
    return doc ? mapUserDoc(doc) : null;
  }

  const db = await getLocalDb();
  if (isEmail) {
    return db.users.find((u) => u.email?.toLowerCase() === normEmail) ?? null;
  }
  return db.users.find((u) => u.phoneNormalized === normPhone) ?? null;
}

export async function findUserByEmail(email: string): Promise<StoredUser | null> {
  return findUserByIdentifier(email);
}

export async function findUserByPhone(phone: string): Promise<StoredUser | null> {
  const norm = normalizeIndianPhone(phone);
  if (!norm) return null;
  return findUserByIdentifier(norm);
}

export async function findUserById(id: string): Promise<PublicUser | null> {
  const mongo = await getMongo();
  if (mongo) {
    const doc = await UserModel.findById(id).lean();
    return doc ? toPublicUser(mapUserDoc(doc)) : null;
  }
  const db = await getLocalDb();
  const found = db.users.find((u) => u.id === id);
  return found ? toPublicUser(found) : null;
}

export async function findUserWithHashById(id: string): Promise<StoredUser | null> {
  const mongo = await getMongo();
  if (mongo) {
    const doc = await UserModel.findById(id).lean();
    return doc ? mapUserDoc(doc) : null;
  }
  const db = await getLocalDb();
  return db.users.find((u) => u.id === id) ?? null;
}

export async function createUser(input: {
  name: string;
  email?: string;
  phone?: string;
  passwordHash: string;
  role?: UserRole;
}): Promise<PublicUser> {
  const id = makeSeedId('user');
  const nowIso = new Date().toISOString();
  const normalizedEmail = input.email?.trim().toLowerCase() || undefined;
  const phoneNormalized = normalizeIndianPhone(input.phone) || undefined;
  const role: UserRole = input.role ?? 'patient';

  const mongo = await getMongo();
  if (mongo) {
    const doc = await UserModel.create({
      _id: id,
      name: input.name.trim(),
      email: normalizedEmail,
      phone: input.phone?.trim() || undefined,
      phoneNormalized,
      passwordHash: input.passwordHash,
      role,
    });
    const created = toPublicUser(mapUserDoc(doc));
    if (phoneNormalized) {
      await linkHistoricalWalkIns(created.id, phoneNormalized);
    }
    return created;
  }

  const db = await getLocalDb();
  const created: StoredUser = {
    id,
    name: input.name.trim(),
    email: normalizedEmail,
    phone: input.phone?.trim() || undefined,
    phoneNormalized,
    passwordHash: input.passwordHash,
    role,
    createdAt: nowIso,
  };
  db.users.push(created);
  writeLocalFile(db);

  if (phoneNormalized) {
    await linkHistoricalWalkIns(created.id, phoneNormalized);
  }
  return toPublicUser(created);
}

/**
 * Automatically links historical walk-in appointments and family profiles
 * matching this normalized 10-digit phone number to the newly signed-up patient.
 */
export async function linkHistoricalWalkIns(
  userId: string,
  phoneNormalized: string
): Promise<number> {
  if (!phoneNormalized) return 0;
  const mongo = await getMongo();
  if (mongo) {
    const res = await AppointmentModel.updateMany(
      { phoneNormalized, userId: /^walkin-/ },
      { $set: { userId } }
    );
    await FamilyMemberModel.updateMany(
      { phoneNormalized, $or: [{ ownerUserId: { $exists: false } }, { ownerUserId: null }, { ownerUserId: /^walkin-/ }] },
      { $set: { ownerUserId: userId } }
    );
    return res.modifiedCount ?? 0;
  }

  const db = await getLocalDb();
  let count = 0;
  for (const appt of db.appointments) {
    if (appt.phoneNormalized === phoneNormalized && appt.userId.startsWith('walkin-')) {
      appt.userId = userId;
      count += 1;
    }
  }
  for (const fm of db.familyMembers) {
    if (
      fm.phoneNormalized === phoneNormalized &&
      (!fm.ownerUserId || fm.ownerUserId.startsWith('walkin-'))
    ) {
      fm.ownerUserId = userId;
    }
  }
  if (count > 0) writeLocalFile(db);
  return count;
}

export async function updateUserPassword(
  userId: string,
  newPasswordHash: string
): Promise<void> {
  const mongo = await getMongo();
  if (mongo) {
    await UserModel.findByIdAndUpdate(userId, { passwordHash: newPasswordHash });
    return;
  }
  const db = await getLocalDb();
  const doc = db.users.find((u) => u.id === userId);
  if (doc) {
    doc.passwordHash = newPasswordHash;
    writeLocalFile(db);
  }
}

export async function linkPhoneToUser(
  userId: string,
  rawPhone: string
): Promise<PublicUser | null> {
  const phoneNormalized = normalizeIndianPhone(rawPhone);
  if (phoneNormalized.length !== 10) return null;
  const display = `+91 ${phoneNormalized.slice(0, 5)} ${phoneNormalized.slice(5)}`;

  const mongo = await getMongo();
  if (mongo) {
    const conflict = await UserModel.findOne({
      phoneNormalized,
      _id: { $ne: userId },
    }).lean();
    if (conflict) {
      throw new Error('PHONE_EXISTS');
    }
    const updated = await UserModel.findByIdAndUpdate(
      userId,
      { $set: { phone: display, phoneNormalized } },
      { new: true }
    ).lean();
    if (!updated) return null;
    await linkHistoricalWalkIns(userId, phoneNormalized);
    const fam = await listFamilyMembersByPhone(phoneNormalized);
    if (!fam.some((f) => f.relation === 'SELF')) {
      await createFamilyMember({
        phoneNormalized,
        ownerUserId: userId,
        name: updated.name,
        relation: 'SELF',
      });
    }
    return toPublicUser(mapUserDoc(updated));
  }

  const db = await getLocalDb();
  const conflict = db.users.find(
    (u) => u.phoneNormalized === phoneNormalized && u.id !== userId
  );
  if (conflict) {
    throw new Error('PHONE_EXISTS');
  }
  const doc = db.users.find((u) => u.id === userId);
  if (!doc) return null;
  doc.phone = display;
  doc.phoneNormalized = phoneNormalized;
  writeLocalFile(db);
  await linkHistoricalWalkIns(userId, phoneNormalized);
  const fam = await listFamilyMembersByPhone(phoneNormalized);
  if (!fam.some((f) => f.relation === 'SELF')) {
    await createFamilyMember({
      phoneNormalized,
      ownerUserId: userId,
      name: doc.name,
      relation: 'SELF',
    });
  }
  return toPublicUser(doc);
}

export async function findDoctorAccount(): Promise<PublicUser | null> {
  const mongo = await getMongo();
  if (mongo) {
    const doc = await UserModel.findOne({ role: 'doctor' }).lean();
    return doc ? toPublicUser(mapUserDoc(doc)) : null;
  }
  const db = await getLocalDb();
  const doc = db.users.find((u) => u.role === 'doctor');
  return doc ? toPublicUser(doc) : null;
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

/* ==================== FAMILY MEMBERS ==================== */

export async function listFamilyMembersByPhone(
  phoneNormalized: string
): Promise<FamilyMember[]> {
  if (!phoneNormalized) return [];
  const mongo = await getMongo();
  if (mongo) {
    const docs = await FamilyMemberModel.find({ phoneNormalized })
      .sort({ createdAt: 1 })
      .lean();
    return docs.map((d) => ({
      id: d._id,
      phoneNormalized: d.phoneNormalized,
      ownerUserId: d.ownerUserId,
      name: d.name,
      relation: d.relation,
      age: d.age,
      gender: d.gender,
      createdAt: new Date(d.createdAt).toISOString(),
    }));
  }

  const db = await getLocalDb();
  return db.familyMembers
    .filter((f) => f.phoneNormalized === phoneNormalized)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function createFamilyMember(input: {
  phoneNormalized: string;
  ownerUserId?: string;
  name: string;
  relation: FamilyRelation;
  age?: string;
  gender?: Gender;
}): Promise<FamilyMember> {
  const id = makeSeedId('fam');
  const nowIso = new Date().toISOString();
  const mongo = await getMongo();
  if (mongo) {
    const doc = await FamilyMemberModel.create({
      _id: id,
      phoneNormalized: input.phoneNormalized,
      ownerUserId: input.ownerUserId,
      name: input.name.trim(),
      relation: input.relation,
      age: input.age?.trim() || undefined,
      gender: input.gender,
    });
    return {
      id: doc._id,
      phoneNormalized: doc.phoneNormalized,
      ownerUserId: doc.ownerUserId,
      name: doc.name,
      relation: doc.relation,
      age: doc.age,
      gender: doc.gender,
      createdAt: new Date(doc.createdAt).toISOString(),
    };
  }

  const db = await getLocalDb();
  const created: FamilyMember = {
    id,
    phoneNormalized: input.phoneNormalized,
    ownerUserId: input.ownerUserId,
    name: input.name.trim(),
    relation: input.relation,
    age: input.age?.trim() || undefined,
    gender: input.gender,
    createdAt: nowIso,
  };
  db.familyMembers.push(created);
  writeLocalFile(db);
  return created;
}

/* ==================== APPOINTMENTS + VISIT COUNTER ==================== */

function mapAppointmentDoc(d: {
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
  bookingSource?: BookingSource;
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
}): PortalAppointment {
  return {
    id: d._id,
    refId: d.refId,
    userId: d.userId,
    patientName: d.patientName,
    patientPhone: d.patientPhone,
    phoneNormalized: d.phoneNormalized ?? normalizeIndianPhone(d.patientPhone),
    familyMemberId: d.familyMemberId,
    familyMemberName: d.familyMemberName,
    familyRelation: d.familyRelation,
    age: d.age,
    dateISO: d.dateISO,
    session: d.session,
    consultationType: d.consultationType,
    bookingSource: d.bookingSource ?? 'ONLINE',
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
    followUpDate: d.followUpDate,
    followUpRemindedAt: d.followUpRemindedAt,
    createdAt: new Date(d.createdAt).toISOString(),
    updatedAt: new Date(d.updatedAt).toISOString(),
  };
}

function attachVisitNumbers(list: PortalAppointment[]): PortalAppointment[] {
  // Sort oldest -> newest to assign sequential Visit #N per phone/person
  const chronological = [...list].sort((a, b) => {
    const d = a.dateISO.localeCompare(b.dateISO);
    if (d !== 0) return d;
    return a.createdAt.localeCompare(b.createdAt);
  });

  const counters = new Map<string, number>();
  const numberById = new Map<string, number>();

  for (const appt of chronological) {
    if (appt.status === 'CANCELLED') continue;
    const baseKey = appt.phoneNormalized || appt.userId;
    const personKey = `${baseKey}:${appt.familyMemberId || appt.patientName.toLowerCase()}`;
    const next = (counters.get(personKey) ?? 0) + 1;
    counters.set(personKey, next);
    numberById.set(appt.id, next);
  }

  return list.map((a) => ({
    ...a,
    visitNumber: numberById.get(a.id),
  }));
}

async function getParchaCounts(ids: string[]): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  if (ids.length === 0) return counts;

  const mongo = await getMongo();
  if (mongo) {
    const rows = await ParchaAttachmentModel.aggregate<{ _id: string; count: number }>([
      { $match: { appointmentId: { $in: ids } } },
      { $group: { _id: '$appointmentId', count: { $sum: 1 } } },
    ]);
    for (const r of rows) counts.set(r._id, r.count);
    return counts;
  }

  const db = await getLocalDb();
  for (const p of db.parchas) {
    if (ids.includes(p.appointmentId)) {
      counts.set(p.appointmentId, (counts.get(p.appointmentId) ?? 0) + 1);
    }
  }
  return counts;
}

export async function listAppointments(
  role: UserRole,
  userId: string,
  phoneNormalized?: string
): Promise<PortalAppointment[]> {
  let raw: PortalAppointment[] = [];
  const mongo = await getMongo();

  if (mongo) {
    const query =
      role === 'doctor'
        ? {}
        : phoneNormalized
          ? { $or: [{ userId }, { phoneNormalized }] }
          : { userId };
    const docs = await AppointmentModel.find(query)
      .sort({ dateISO: -1, createdAt: -1 })
      .lean();
    raw = docs.map(mapAppointmentDoc);
  } else {
    const db = await getLocalDb();
    raw =
      role === 'doctor'
        ? [...db.appointments]
        : db.appointments.filter(
            (a) =>
              a.userId === userId ||
              (Boolean(phoneNormalized) && a.phoneNormalized === phoneNormalized)
          );
    raw.sort((a, b) => {
      const d = b.dateISO.localeCompare(a.dateISO);
      if (d !== 0) return d;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }

  const withVisit = attachVisitNumbers(raw);
  const counts = await getParchaCounts(withVisit.map((a) => a.id));
  return withVisit.map((a) => ({ ...a, parchaCount: counts.get(a.id) ?? 0 }));
}

export async function findAppointmentById(
  id: string
): Promise<PortalAppointment | null> {
  const mongo = await getMongo();
  let appt: PortalAppointment | null = null;
  if (mongo) {
    const d = await AppointmentModel.findById(id).lean();
    appt = d ? mapAppointmentDoc(d) : null;
  } else {
    const db = await getLocalDb();
    appt = db.appointments.find((a) => a.id === id) ?? null;
  }
  if (!appt) return null;
  const counts = await getParchaCounts([appt.id]);
  return { ...appt, parchaCount: counts.get(appt.id) ?? 0 };
}

export async function createAppointment(input: {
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
  bookingSource?: BookingSource;
  symptoms: SymptomChipId[];
  notes?: string;
  doctorNotes?: string;
  status?: AppointmentStatus;
  fee: number;
  paymentStatus?: PaymentStatus;
  paymentMethod?: PaymentMethod;
  followUpDate?: string;
}): Promise<PortalAppointment> {
  const id = makeSeedId('appt');
  const nowIso = new Date().toISOString();
  const phoneNormalized =
    input.phoneNormalized || normalizeIndianPhone(input.patientPhone) || undefined;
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
      phoneNormalized,
      familyMemberId: input.familyMemberId,
      familyMemberName: input.familyMemberName?.trim() || undefined,
      familyRelation: input.familyRelation,
      age: input.age?.trim() || undefined,
      dateISO: input.dateISO,
      session: input.session,
      consultationType: input.consultationType,
      bookingSource: input.bookingSource ?? 'ONLINE',
      symptoms: input.symptoms,
      notes: input.notes?.trim() || undefined,
      doctorNotes: input.doctorNotes?.trim() || undefined,
      status: input.status ?? 'PENDING',
      fee: input.fee,
      paymentStatus: input.paymentStatus ?? 'UNPAID',
      paymentMethod: input.paymentMethod,
      meetingLink,
      followUpDate: input.followUpDate || undefined,
    });
    return { ...mapAppointmentDoc(d), parchaCount: 0 };
  }

  const db = await getLocalDb();
  const record: PortalAppointment = {
    id,
    refId: input.refId,
    userId: input.userId,
    patientName: input.patientName.trim(),
    patientPhone: input.patientPhone?.trim() || undefined,
    phoneNormalized,
    familyMemberId: input.familyMemberId,
    familyMemberName: input.familyMemberName?.trim() || undefined,
    familyRelation: input.familyRelation,
    age: input.age?.trim() || undefined,
    dateISO: input.dateISO,
    session: input.session,
    consultationType: input.consultationType,
    bookingSource: input.bookingSource ?? 'ONLINE',
    symptoms: input.symptoms,
    notes: input.notes?.trim() || undefined,
    doctorNotes: input.doctorNotes?.trim() || undefined,
    status: input.status ?? 'PENDING',
    fee: input.fee,
    paymentStatus: input.paymentStatus ?? 'UNPAID',
    paymentMethod: input.paymentMethod,
    meetingLink,
    followUpDate: input.followUpDate || undefined,
    parchaCount: 0,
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
    followUpDate: string;
    followUpRemindedAt: string;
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
    const counts = await getParchaCounts([d._id]);
    return { ...mapAppointmentDoc(d), parchaCount: counts.get(d._id) ?? 0 };
  }

  const db = await getLocalDb();
  const item = db.appointments.find((a) => a.id === id);
  if (!item) return null;
  Object.assign(item, patch, { updatedAt: nowIso });
  writeLocalFile(db);
  const counts = await getParchaCounts([item.id]);
  return { ...item, parchaCount: counts.get(item.id) ?? 0 };
}

/* ==================== PHONE LOOKUP & DIRECTORY ==================== */

export async function lookupByPhone(rawPhone: string): Promise<PhoneLookupResult> {
  const phoneNormalized = normalizeIndianPhone(rawPhone);
  if (phoneNormalized.length !== 10) {
    return { found: false, phoneNormalized, priorVisits: 0, familyMembers: [] };
  }

  const allDoctorAppts = await listAppointments('doctor', 'lookup');
  const matching = allDoctorAppts.filter(
    (a) => a.phoneNormalized === phoneNormalized
  );
  const nonCancelled = matching.filter((a) => a.status !== 'CANCELLED');
  const familyMembers = await listFamilyMembersByPhone(phoneNormalized);
  const existingUser = await findUserByPhone(phoneNormalized);

  const primaryName =
    existingUser?.name ||
    familyMembers.find((f) => f.relation === 'SELF')?.name ||
    matching[0]?.patientName;

  return {
    found: Boolean(existingUser || matching.length > 0 || familyMembers.length > 0),
    phoneNormalized,
    primaryName,
    priorVisits: nonCancelled.length,
    lastVisitDate: nonCancelled[0]?.dateISO,
    familyMembers,
  };
}

export async function listPatientDirectory(
  search?: string
): Promise<PatientDirectoryEntry[]> {
  const appointments = await listAppointments('doctor', 'directory');
  const q = search?.trim().toLowerCase() || '';
  const qDigits = q.replace(/\D/g, '');

  const map = new Map<string, PortalAppointment[]>();
  for (const appt of appointments) {
    const key = appt.phoneNormalized || appt.userId;
    const arr = map.get(key) ?? [];
    arr.push(appt);
    map.set(key, arr);
  }

  const entries: PatientDirectoryEntry[] = [];
  for (const [key, appts] of Array.from(map.entries())) {
    const phoneNormalized = /^\d{10}$/.test(key) ? key : undefined;
    const nonCancelled = appts.filter((a) => a.status !== 'CANCELLED');
    const familyMembers = phoneNormalized
      ? await listFamilyMembersByPhone(phoneNormalized)
      : [];
    const primaryName =
      familyMembers.find((f) => f.relation === 'SELF')?.name ||
      appts[0]?.patientName ||
      'Unknown Patient';

    const totalPaidAmount = appts
      .filter((a) => a.paymentStatus === 'PAID')
      .reduce((sum, a) => sum + a.fee, 0);

    const matchesSearch =
      !q ||
      primaryName.toLowerCase().includes(q) ||
      appts.some((a) => a.patientName.toLowerCase().includes(q)) ||
      familyMembers.some((f) => f.name.toLowerCase().includes(q)) ||
      (qDigits.length >= 3 && Boolean(phoneNormalized?.includes(qDigits)));

    if (!matchesSearch) continue;

    entries.push({
      key,
      phoneNormalized,
      primaryName,
      totalVisits: nonCancelled.length,
      lastVisitDate: nonCancelled[0]?.dateISO,
      totalPaidAmount,
      familyMembers,
      appointments: appts,
    });
  }

  return entries.sort((a, b) =>
    (b.lastVisitDate || '').localeCompare(a.lastVisitDate || '')
  );
}

/* ==================== PARCHA ATTACHMENTS ==================== */

export async function listParchasByAppointment(
  appointmentId: string,
  includeData = true
): Promise<ParchaAttachment[] | ParchaAttachmentMeta[]> {
  const mongo = await getMongo();
  if (mongo) {
    if (includeData) {
      const docs = await ParchaAttachmentModel.find({ appointmentId })
        .sort({ uploadedAt: -1 })
        .lean();
      return docs.map((d) => ({
        id: d._id,
        appointmentId: d.appointmentId,
        phoneNormalized: d.phoneNormalized,
        label: d.label,
        mimeType: d.mimeType,
        sizeKb: d.sizeKb,
        uploadedAt: new Date(d.uploadedAt).toISOString(),
        dataUrl: d.dataUrl,
      }));
    }
    const docs = await ParchaAttachmentModel.find(
      { appointmentId },
      { dataUrl: 0 }
    )
      .sort({ uploadedAt: -1 })
      .lean();
    return docs.map((d) => ({
      id: d._id,
      appointmentId: d.appointmentId,
      phoneNormalized: d.phoneNormalized,
      label: d.label,
      mimeType: d.mimeType,
      sizeKb: d.sizeKb,
      uploadedAt: new Date(d.uploadedAt).toISOString(),
    }));
  }

  const db = await getLocalDb();
  return db.parchas
    .filter((p) => p.appointmentId === appointmentId)
    .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
    .map((p) =>
      includeData
        ? p
        : {
            id: p.id,
            appointmentId: p.appointmentId,
            phoneNormalized: p.phoneNormalized,
            label: p.label,
            mimeType: p.mimeType,
            sizeKb: p.sizeKb,
            uploadedAt: p.uploadedAt,
          }
    );
}

export async function addParchaAttachment(input: {
  appointmentId: string;
  phoneNormalized?: string;
  label?: string;
  mimeType: string;
  dataUrl: string;
  sizeKb: number;
}): Promise<ParchaAttachment> {
  const id = makeSeedId('parcha');
  const nowIso = new Date().toISOString();
  const label = input.label?.trim() || 'Prescription / Parcha';

  const mongo = await getMongo();
  if (mongo) {
    const doc = await ParchaAttachmentModel.create({
      _id: id,
      appointmentId: input.appointmentId,
      phoneNormalized: input.phoneNormalized,
      label,
      mimeType: input.mimeType,
      dataUrl: input.dataUrl,
      sizeKb: input.sizeKb,
      uploadedAt: new Date(nowIso),
    });
    return {
      id: doc._id,
      appointmentId: doc.appointmentId,
      phoneNormalized: doc.phoneNormalized,
      label: doc.label,
      mimeType: doc.mimeType,
      dataUrl: doc.dataUrl,
      sizeKb: doc.sizeKb,
      uploadedAt: new Date(doc.uploadedAt).toISOString(),
    };
  }

  const db = await getLocalDb();
  const created: ParchaAttachment = {
    id,
    appointmentId: input.appointmentId,
    phoneNormalized: input.phoneNormalized,
    label,
    mimeType: input.mimeType,
    dataUrl: input.dataUrl,
    sizeKb: input.sizeKb,
    uploadedAt: nowIso,
  };
  db.parchas.unshift(created);
  writeLocalFile(db);
  return created;
}

export async function deleteParchaAttachment(
  parchaId: string,
  appointmentId: string
): Promise<boolean> {
  const mongo = await getMongo();
  if (mongo) {
    const res = await ParchaAttachmentModel.deleteOne({
      _id: parchaId,
      appointmentId,
    });
    return (res.deletedCount ?? 0) > 0;
  }

  const db = await getLocalDb();
  const idx = db.parchas.findIndex(
    (p) => p.id === parchaId && p.appointmentId === appointmentId
  );
  if (idx === -1) return false;
  db.parchas.splice(idx, 1);
  writeLocalFile(db);
  return true;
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
