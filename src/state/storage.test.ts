import { describe, expect, it } from 'vitest';
import { REFERENCE_BANK } from '../domain/constants';
import { parseStoredInputs } from './storage';

describe('parseStoredInputs', () => {
  it('round-trips saved inputs', () => {
    expect(parseStoredInputs(JSON.stringify(REFERENCE_BANK))).toEqual(REFERENCE_BANK);
  });

  it('keeps only known fields', () => {
    const parsed = parseStoredInputs(JSON.stringify({ ...REFERENCE_BANK, extra: 'x' }));
    expect(parsed).toEqual(REFERENCE_BANK);
  });

  it('rejects missing, malformed or out-of-range data', () => {
    expect(parseStoredInputs(null)).toBeNull();
    expect(parseStoredInputs('not json')).toBeNull();
    expect(parseStoredInputs('42')).toBeNull();
    expect(parseStoredInputs(JSON.stringify({ ...REFERENCE_BANK, year: 2031 }))).toBeNull();
    expect(parseStoredInputs(JSON.stringify({ ...REFERENCE_BANK, cet1: 10 }))).toBeNull();
    expect(parseStoredInputs(JSON.stringify({ ...REFERENCE_BANK, scenarioMode: 'other' }))).toBeNull();
    const { scenarioMode: _omit, ...withoutMode } = REFERENCE_BANK;
    expect(parseStoredInputs(JSON.stringify(withoutMode))).toBeNull();
  });
});
