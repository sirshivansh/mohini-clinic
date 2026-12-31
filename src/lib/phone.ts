/**
 * Canonical Indian mobile number normalization utility.
 * Strips "+91", leading "0", spaces, dashes, and parentheses to return
 * a clean 10-digit Indian mobile number when valid.
 */
export function normalizeIndianPhone(raw: string | undefined | null): string {
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  if (digits.length > 10) {
    return digits.slice(-10);
  }
  return digits;
}

export function isValidIndianPhone(raw: string | undefined | null): boolean {
  const norm = normalizeIndianPhone(raw);
  return /^[6-9]\d{9}$/.test(norm);
}

export function formatPhoneDisplay(raw: string | undefined | null): string {
  const norm = normalizeIndianPhone(raw);
  if (norm.length === 10) {
    return `+91 ${norm.slice(0, 5)} ${norm.slice(5)}`;
  }
  return raw?.trim() || '';
}

export function buildWhatsAppLink(phone: string, text: string): string {
  const norm = normalizeIndianPhone(phone);
  if (!norm) return `https://wa.me/919648656667?text=${encodeURIComponent(text)}`;
  return `https://wa.me/91${norm}?text=${encodeURIComponent(text)}`;
}
