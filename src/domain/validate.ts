import { LIMITS } from './constants';
import type { FieldErrors, FieldWarnings, Inputs, RawInputs, RawNumericField } from './types';

export type ValidationResult =
  | { ok: true; inputs: Inputs; warnings: FieldWarnings }
  | { ok: false; errors: FieldErrors; warnings: FieldWarnings };

/** Parses a typed number. Commas are allowed as thousands separators. Returns null if empty or not a number. */
export function parseNumber(raw: string): number | null {
  const s = raw.trim().replace(/,/g, '');
  if (s === '') return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** Shows a limit with a true minus sign: −50%. */
const showLimit = (n: number, unit: '£bn' | '%') => `${n < 0 ? '−' : ''}${Math.abs(n)}${unit === '%' ? '%' : ''}`;

/**
 * Converts raw form strings into validated Inputs (amounts in £bn, rates as decimals).
 * Errors block the results; warnings flag unusual but allowed inputs.
 */
export function validate(raw: RawInputs): ValidationResult {
  const errors: FieldErrors = {};
  const warnings: FieldWarnings = {};
  const values: Partial<Record<RawNumericField, number>> = {};

  const read = (field: RawNumericField, opts: { min?: number; max?: number; unit: '£bn' | '%' }) => {
    const n = parseNumber(raw[field]);
    if (n === null) {
      errors[field] = raw[field].trim() === '' ? 'Enter a value.' : 'Enter a number, for example 12.5.';
      return;
    }
    const min = opts.min ?? 0;
    if (n < min) {
      errors[field] = min === 0 ? 'Enter 0 or more.' : `Enter ${showLimit(min, opts.unit)} or more.`;
      return;
    }
    if (opts.max !== undefined && n > opts.max) {
      errors[field] = `Enter ${showLimit(opts.max, opts.unit)} or less.`;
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

  const { cet1, creditRwa, marketRwa, opRwa, standardisedRwa, ccyb } = values;
  const modelled =
    creditRwa !== undefined && marketRwa !== undefined && opRwa !== undefined ? creditRwa + marketRwa + opRwa : undefined;

  if (modelled !== undefined && modelled <= 0) {
    errors.modelledRwa = 'Modelled RWA must be more than 0. Enter at least one RWA amount.';
  }
  if (standardisedRwa !== undefined && standardisedRwa <= 0) {
    errors.standardisedRwa = 'Standardised RWA must be more than 0.';
  }

  // Warnings: unusual but allowed.
  if (modelled !== undefined && modelled > 0 && standardisedRwa !== undefined && standardisedRwa > 0) {
    if (standardisedRwa < modelled) {
      warnings.standardisedRwa =
        'Unusual: models normally give lower RWA than the standardised approaches. Check your inputs.';
    } else if (opRwa !== undefined && standardisedRwa < opRwa) {
      warnings.standardisedRwa = 'Standardised RWA includes operational risk, so it is normally at least as large.';
    }
  }
  if (ccyb !== undefined && ccyb > 2) {
    warnings.ccyb = 'A UK CCyB above 2% is unusual. Check the latest rate set by the Bank of England.';
  }
  if (cet1 !== undefined && modelled !== undefined && modelled > 0 && cet1 > modelled) {
    warnings.cet1 = 'CET1 is larger than RWA, which is very unusual. Check that both are in £bn.';
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors, warnings };

  const v = values as Record<RawNumericField, number>;
  return {
    ok: true,
    warnings,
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
      scenarioMode: raw.scenarioMode,
    },
  };
}
