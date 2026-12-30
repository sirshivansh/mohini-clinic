import type {
  AppointmentRecord,
  BookingDraft,
  BookingValidationResult,
  Lang,
  SessionKey,
  SymptomChipId,
} from '@/types';
import { CLINIC } from './clinic-data';
import { formatDateDisplay, isSundayDate } from './ist-time';

const REF_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const SYMPTOM_LABELS: Record<SymptomChipId, { en: string; hi: string }> = {
  womens_health: {
    en: "Women's Health & Gynecology (C.G.O.)",
    hi: 'महिला स्वास्थ्य एवं स्त्री रोग (C.G.O.)',
  },
  child_health: {
    en: 'Child Health & Pediatrics (C.C.H.)',
    hi: 'बाल स्वास्थ्य एवं शिशु रोग (C.C.H.)',
  },
  general_medicine: {
    en: 'General & Family Medicine (D. Pharma)',
    hi: 'सामान्य एवं पारिवारिक चिकित्सा (D. Pharma)',
  },
  ayurvedic_care: {
    en: 'Holistic Ayurvedic Care (B.A.M.S.)',
    hi: 'समग्र आयुर्वेदिक देखभाल (B.A.M.S.)',
  },
  fever: {
    en: 'Fever / Cold',
    hi: 'बुखार / सर्दी-जुकाम',
  },
  stomach: {
    en: 'Stomach / Digestion',
    hi: 'पेट / पाचन',
  },
  bp_sugar: {
    en: 'BP / Sugar',
    hi: 'बी.पी. / शुगर',
  },
  skin: {
    en: 'Skin Concerns',
    hi: 'त्वचा संबंधी',
  },
  other: {
    en: 'Other',
    hi: 'अन्य',
  },
};

export function makeRefId(): string {
  let code = '';
  for (let i = 0; i < 4; i++) {
    const idx = Math.floor(Math.random() * REF_CHARS.length);
    code += REF_CHARS[idx];
  }
  return `MC-${code}`;
}

export function validateBooking(draft: BookingDraft): BookingValidationResult {
  const errors: BookingValidationResult['errors'] = {};
  if (!draft.name.trim()) {
    errors.name = true;
  }
  if (!draft.dateISO || !/^\d{4}-\d{2}-\d{2}$/.test(draft.dateISO)) {
    errors.date = true;
  } else if (isSundayDate(draft.dateISO)) {
    errors.sunday = true;
  }
  if (draft.session !== 'morning' && draft.session !== 'evening') {
    errors.session = true;
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

function formatSessionLabel(session: SessionKey, lang: Lang): string {
  if (session === 'morning') {
    return lang === 'hi'
      ? 'सुबह की OPD (10:00 AM – 2:00 PM)'
      : 'Morning OPD (10:00 AM – 2:00 PM)';
  }
  return lang === 'hi'
    ? 'शाम की OPD (6:00 PM – 7:00 PM)'
    : 'Evening OPD (6:00 PM – 7:00 PM)';
}

export function buildWhatsAppMessage(draft: BookingDraft, refId: string): string {
  const dateDisplay = formatDateDisplay(draft.dateISO);
  const sessionText = formatSessionLabel(draft.session, draft.lang);
  const symptomsText =
    draft.symptoms.length > 0
      ? draft.symptoms
          .map((id) => SYMPTOM_LABELS[id][draft.lang])
          .join(', ')
      : draft.lang === 'hi'
        ? 'सामान्य परामर्श'
        : 'General consultation';

  const lines =
    draft.lang === 'hi'
      ? [
          'नमस्ते! मैं अपॉइंटमेंट बुक करना चाहता/चाहती हूँ।',
          `Ref: ${refId}`,
          `Name: ${draft.name.trim()}`,
          draft.age?.trim() ? `Age: ${draft.age.trim()}` : null,
          `Date: ${dateDisplay}`,
          `Session: ${sessionText}`,
          `Symptoms: ${symptomsText}`,
          draft.notes?.trim() ? `Notes: ${draft.notes.trim()}` : null,
        ]
      : [
          'Namaste! I would like to book an OPD appointment at Mohini Clinic.',
          `Ref: ${refId}`,
          `Name: ${draft.name.trim()}`,
          draft.age?.trim() ? `Age: ${draft.age.trim()}` : null,
          `Date: ${dateDisplay}`,
          `Session: ${sessionText}`,
          `Care / Symptoms: ${symptomsText}`,
          draft.notes?.trim() ? `Notes: ${draft.notes.trim()}` : null,
        ];

  return lines.filter((line): line is string => line !== null).join('\n');
}

export function buildWhatsAppUrl(draft: BookingDraft, refId: string): string {
  const msg = buildWhatsAppMessage(draft, refId);
  return `${CLINIC.whatsappBaseUrl}?text=${encodeURIComponent(msg)}`;
}

export function createAppointmentRecord(
  draft: BookingDraft,
  refId: string,
  createdAtISO: string
): AppointmentRecord {
  return {
    id: refId,
    name: draft.name.trim(),
    age: draft.age?.trim() || undefined,
    dateISO: draft.dateISO,
    session: draft.session,
    symptoms: [...draft.symptoms],
    notes: draft.notes?.trim() || undefined,
    createdAtISO,
    lang: draft.lang,
  };
}
