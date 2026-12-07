import { FLOOR_YEARS } from '../domain/constants';
import type { FloorYear, RawInputs, RawNumericField } from '../domain/types';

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

/**
 * sessionStorage versions: values last only for the current tab or window, so they are
 * cleared whenever the site is opened afresh.
 */
export function readSession(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeSession(key: string, value: string): void {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Ignore: the disclaimer then simply shows again on the next page load.
  }
}

export const STORAGE_KEYS = {
  disclaimer: 'capitallens.disclaimerAccepted',
  inputs: 'capitallens.inputs.v1',
  learningMode: 'capitallens.learningMode',
} as const;

const NUMERIC_FIELDS: readonly RawNumericField[] = [
  'cet1',
  'creditRwa',
  'marketRwa',
  'opRwa',
  'standardisedRwa',
  'pillar2a',
  'ccyb',
  'systemicBuffer',
  'scenario',
];

/**
 * Reads saved inputs back from JSON. Anything malformed (old format, edited by hand)
 * returns null, so the app falls back to the example bank instead of crashing.
 */
export function parseStoredInputs(json: string | null): RawInputs | null {
  if (!json) return null;
  try {
    const data: unknown = JSON.parse(json);
    if (typeof data !== 'object' || data === null) return null;
    const d = data as Record<string, unknown>;
    if (!NUMERIC_FIELDS.every((f) => typeof d[f] === 'string' && (d[f] as string).length <= 30)) return null;
    if (!FLOOR_YEARS.includes(d.year as FloorYear)) return null;
    if (d.scenarioMode !== 'all' && d.scenarioMode !== 'modelled') return null;
    const out = { year: d.year as FloorYear, scenarioMode: d.scenarioMode } as RawInputs;
    for (const f of NUMERIC_FIELDS) out[f] = d[f] as string;
    return out;
  } catch {
    return null;
  }
}
