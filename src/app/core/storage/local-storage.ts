import { Injectable } from '@angular/core';

/**
 * Thin, failure-tolerant wrapper around `window.localStorage`.
 * Storage can be unavailable (private mode, quota, disabled cookies) or hold stale/corrupt
 * data, so reads are validated by a type guard and every access is guarded.
 */
@Injectable({ providedIn: 'root' })
export class LocalStorage {
  read<T>(key: string, isValid: (value: unknown) => value is T): T | null {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return null;
      const parsed: unknown = JSON.parse(raw);
      return isValid(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }

  write(key: string, value: unknown): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Persistence is best-effort; the in-memory state remains the source of truth.
    }
  }
}
