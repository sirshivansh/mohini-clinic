import type { AppointmentAdapter, AppointmentRecord } from '@/types';

export const DESK_PIN = '1947';
export const DESK_STORAGE_KEY = 'mohini_clinic_appointments_v1';
export const DESK_SESSION_KEY = 'mohini_clinic_desk_unlocked';
export const DESK_LOCKOUT_KEY = 'mohini_clinic_desk_lockout';
export const DESK_MAX_ATTEMPTS = 5;
export const DESK_COOLDOWN_MS = 60_000;

/**
 * LocalStorage-backed implementation of AppointmentAdapter.
 * Swap this single export with a Firebase/Supabase adapter later if needed.
 */
export class LocalStorageAdapter implements AppointmentAdapter {
  private readonly key: string;

  constructor(storageKey: string = DESK_STORAGE_KEY) {
    this.key = storageKey;
  }

  async list(): Promise<AppointmentRecord[]> {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(this.key);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return (parsed as AppointmentRecord[]).sort((a, b) =>
        b.createdAtISO.localeCompare(a.createdAtISO)
      );
    } catch {
      return [];
    }
  }

  async add(appointment: AppointmentRecord): Promise<void> {
    if (typeof window === 'undefined') return;
    try {
      const existing = await this.list();
      const updated = [appointment, ...existing].slice(0, 200);
      window.localStorage.setItem(this.key, JSON.stringify(updated));
    } catch {
      // Ignore storage quota/privacy mode failures gracefully
    }
  }

  async clear(): Promise<void> {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(this.key);
    } catch {
      // Ignore storage failures gracefully
    }
  }
}

export const appointmentAdapter: AppointmentAdapter = new LocalStorageAdapter();
