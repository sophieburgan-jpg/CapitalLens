/**
 * Safe wrappers around localStorage. Storage can be unavailable (private windows,
 * blocked site data), so every access is guarded and failures are ignored.
 */
export function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore: the app works without storage.
  }
}

export const STORAGE_KEYS = {
  disclaimer: 'capitallens.disclaimerAccepted',
} as const;
