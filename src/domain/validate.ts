import { LIMITS } from './constants';
import type { FieldErrors, Inputs, RawInputs, RawNumericField } from './types';

export type ValidationResult = { ok: true; inputs: Inputs } | { ok: false; errors: FieldErrors };

/** Parses a typed number. Commas are allowed as thousands separators. Returns null if empty or not a number. */
export function parseNumber(raw: string): number | null {
  const s = raw.trim().replace(/,/g, '');
  if (s === '') return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/**
 * Converts raw form strings into validated Inputs (amounts in £bn, rates as decimals).
 * Session 1 checks: required, numeric, non-negative, D7 caps, scenario range,
 * modelled RWA > 0 and standardised RWA > 0.
 */
export function validate(raw: RawInputs): ValidationResult {
  const errors: FieldErrors = {};
  const values: Partial<Record<RawNumericField, number>> = {};

  const read = (field: RawNumericField, opts: { min?: number; max?: number; unit: '£bn' | '%' }) => {
    const n = parseNumber(raw[field]);
    if (n === null) {
      errors[field] = raw[field].trim() === '' ? 'Enter a value.' : 'Enter a number, for example 12.5.';
      return;
    }
    const min = opts.min ?? 0;
    if (n < min) {
      errors[field] = min === 0 ? 'Enter 0 or more.' : `Enter ${min}${opts.unit === '%' ? '%' : ''} or more.`;
      return;
    }
    if (opts.max !== undefined && n > opts.max) {
      errors[field] = `Enter ${opts.max}${opts.unit === '%' ? '%' : ''} or less.`;
      return;
    }
    values[field] = n;
  };

  read('cet1', { unit: '£bn' });
  read('creditRwa', { unit: '£bn' });
  read('marketRwa', { unit: '£bn' });
  read('opRwa', { unit: '£bn' });
  read('standardisedRwa', { unit: '£bn' });
  read('pillar2a', { unit: '%', max: LIMITS.pillar2aMaxPct });
  read('ccyb', { unit: '%', max: LIMITS.ccybMaxPct });
  read('systemicBuffer', { unit: '%', max: LIMITS.systemicMaxPct });
  read('scenario', { unit: '%', min: LIMITS.scenarioMinPct, max: LIMITS.scenarioMaxPct });

  const { creditRwa, marketRwa, opRwa, standardisedRwa } = values;
  if (creditRwa !== undefined && marketRwa !== undefined && opRwa !== undefined && creditRwa + marketRwa + opRwa <= 0) {
    errors.modelledRwa = 'Modelled RWA must be more than 0. Enter at least one RWA amount.';
  }
  if (standardisedRwa !== undefined && standardisedRwa <= 0) {
    errors.standardisedRwa = 'Standardised RWA must be more than 0.';
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const v = values as Record<RawNumericField, number>;
  return {
    ok: true,
    inputs: {
      cet1: v.cet1,
      creditRwa: v.creditRwa,
      marketRwa: v.marketRwa,
      opRwa: v.opRwa,
      standardisedRwa: v.standardisedRwa,
      year: raw.year,
      pillar2a: v.pillar2a / 100,
      ccyb: v.ccyb / 100,
      systemicBuffer: v.systemicBuffer / 100,
      scenario: v.scenario / 100,
    },
  };
}
