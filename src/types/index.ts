export type Lang = 'en' | 'hi';

export type ClinicStatusCode =
  | 'OPEN_MORNING'
  | 'MIDDAY_BREAK'
  | 'OPEN_EVENING'
  | 'AFTER_HOURS'
  | 'SUNDAY';

export type SessionKey = 'morning' | 'evening';

export type SymptomChipId =
  | 'womens_health'
  | 'child_health'
  | 'general_medicine'
  | 'ayurvedic_care'
  | 'fever'
  | 'stomach'
  | 'bp_sugar'
  | 'skin'
  | 'other';

export interface IstParts {
  weekday: string; // 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'
  dayIndex: number; // 0 = Sun, 1 = Mon, ..., 6 = Sat
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  hour: number; // 0-23
  minute: number; // 0-59
  totalMinutes: number; // hour * 60 + minute
  dateISO: string; // YYYY-MM-DD in IST
}

export interface ClinicStatus {
  code: ClinicStatusCode;
  isOpen: boolean;
  minutesUntilChange: number;
  opensDay: 'today' | 'tomorrow' | 'monday';
}

export interface BookingDraft {
  name: string;
  age?: string;
  dateISO: string;
  session: SessionKey;
  symptoms: SymptomChipId[];
  notes?: string;
  lang: Lang;
}

export interface BookingValidationResult {
  valid: boolean;
  errors: {
    name?: boolean;
    date?: boolean;
    sunday?: boolean;
    session?: boolean;
  };
}

export interface AppointmentRecord {
  id: string; // MC-XXXX
  name: string;
  age?: string;
  dateISO: string;
  session: SessionKey;
  symptoms: SymptomChipId[];
  notes?: string;
  createdAtISO: string;
  lang: Lang;
}

export interface AppointmentAdapter {
  list(): Promise<AppointmentRecord[]>;
  add(appointment: AppointmentRecord): Promise<void>;
  clear(): Promise<void>;
}
