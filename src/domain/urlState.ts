import { FLOOR_YEARS } from './constants';
import type { FloorYear, RawInputs, RawNumericField } from './types';
import { validate } from './validate';

/** Short, stable parameter names for shareable links. Changing them breaks old links. */
const PARAMS: Readonly<Record<RawNumericField, string>> = {
  cet1: 'cet1',
  creditRwa: 'cr',
  marketRwa: 'mr',
  opRwa: 'or',
  standardisedRwa: 'sa',
  pillar2a: 'p2a',
  ccyb: 'ccyb',
  systemicBuffer: 'sys',
  scenario: 's',
};
const YEAR_PARAM = 'y';
const MODE_PARAM = 'mode';

/** Encodes inputs as a query string (model inputs only, never personal data). */
export function encodeShareParams(raw: RawInputs): string {
  const p = new URLSearchParams();
  for (const [field, key] of Object.entries(PARAMS) as [RawNumericField, string][]) {
    p.set(key, raw[field].trim());
  }
  p.set(YEAR_PARAM, String(raw.year));
  p.set(MODE_PARAM, raw.scenarioMode);
  return p.toString();
}

/** The full link to the Results page for these inputs. */
export function buildShareUrl(raw: RawInputs, location: Pick<Location, 'origin' | 'pathname'>): string {
  return `${location.origin}${location.pathname}#/results?${encodeShareParams(raw)}`;
}

export type DecodeResult = { status: 'none' } | { status: 'invalid' } | { status: 'ok'; raw: RawInputs };

/**
 * Reads inputs from a query string. Returns 'none' if the link carries no inputs, and 'invalid'
 * if any value is missing or fails the same validation as the form, so a broken link is
 * ignored as a whole rather than half-applied.
 */
export function decodeShareParams(query: string): DecodeResult {
  const p = new URLSearchParams(query);
  const keys = [...Object.values(PARAMS), YEAR_PARAM, MODE_PARAM];
  if (!keys.some((k) => p.has(k))) return { status: 'none' };
  if (!keys.every((k) => p.has(k))) return { status: 'invalid' };

  const year = Number(p.get(YEAR_PARAM)) as FloorYear;
  const mode = p.get(MODE_PARAM);
  if (!FLOOR_YEARS.includes(year) || (mode !== 'all' && mode !== 'modelled')) return { status: 'invalid' };

  const raw = { year, scenarioMode: mode } as RawInputs;
  for (const [field, key] of Object.entries(PARAMS) as [RawNumericField, string][]) {
    raw[field] = (p.get(key) ?? '').slice(0, 30);
  }
  return validate(raw).ok ? { status: 'ok', raw } : { status: 'invalid' };
}

/** The query part of a hash route: "#/results?cet1=10" → "cet1=10". */
export function hashQuery(hash: string): string {
  const i = hash.indexOf('?');
  return i === -1 ? '' : hash.slice(i + 1);
}
