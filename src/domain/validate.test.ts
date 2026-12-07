import { describe, expect, it } from 'vitest';
import { REFERENCE_BANK } from './constants';
import { parseNumber, validate } from './validate';

describe('parseNumber', () => {
  it('parses plain, decimal and comma-separated numbers', () => {
    expect(parseNumber('10')).toBe(10);
    expect(parseNumber(' 12.5 ')).toBe(12.5);
    expect(parseNumber('1,000')).toBe(1000);
    expect(parseNumber('1.')).toBe(1);
  });
  it('returns null for empty or non-numeric text', () => {
    expect(parseNumber('')).toBeNull();
    expect(parseNumber('abc')).toBeNull();
  });
});

describe('validate', () => {
  it('accepts the reference bank and converts percentages to decimals', () => {
    const v = validate(REFERENCE_BANK);
    expect(v.ok).toBe(true);
    if (v.ok) {
      expect(v.inputs.cet1).toBe(10);
      expect(v.inputs.pillar2a).toBe(0.02);
      expect(v.inputs.ccyb).toBe(0.02);
      expect(v.inputs.scenario).toBe(0);
      expect(v.inputs.year).toBe(2030);
    }
  });

  it('T5 – rejects zero modelled RWA', () => {
    const v = validate({ ...REFERENCE_BANK, creditRwa: '0', marketRwa: '0', opRwa: '0' });
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.errors.modelledRwa).toMatch(/more than 0/);
  });

  it('T14 – rejects negative, empty, non-numeric and out-of-range values', () => {
    const v = validate({
      ...REFERENCE_BANK,
      cet1: '-1',
      creditRwa: '',
      marketRwa: 'five',
      pillar2a: '11',
      ccyb: '3',
      systemicBuffer: '6',
      scenario: '-60',
    });
    expect(v.ok).toBe(false);
    if (!v.ok) {
      expect(v.errors.cet1).toBe('Enter 0 or more.');
      expect(v.errors.creditRwa).toBe('Enter a value.');
      expect(v.errors.marketRwa).toMatch(/Enter a number/);
      expect(v.errors.pillar2a).toBe('Enter 10% or less.');
      expect(v.errors.ccyb).toBe('Enter 2.5% or less.');
      expect(v.errors.systemicBuffer).toBe('Enter 5% or less.');
      expect(v.errors.scenario).toBe('Enter −50% or more.');
    }
  });

  it('rejects a scenario above +100%', () => {
    const v = validate({ ...REFERENCE_BANK, scenario: '110' });
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.errors.scenario).toBe('Enter 100% or less.');
  });

  it('rejects zero standardised RWA', () => {
    const v = validate({ ...REFERENCE_BANK, standardisedRwa: '0' });
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.errors.standardisedRwa).toMatch(/more than 0/);
  });
});

describe('warnings (non-blocking)', () => {
  it('flags standardised RWA below modelled RWA but still validates', () => {
    const v = validate({ ...REFERENCE_BANK, standardisedRwa: '60' });
    expect(v.ok).toBe(true);
    expect(v.warnings.standardisedRwa).toMatch(/Unusual/);
  });

  it('flags a CCyB above 2% and CET1 larger than RWA', () => {
    const v = validate({ ...REFERENCE_BANK, ccyb: '2.5', cet1: '80' });
    expect(v.ok).toBe(true);
    expect(v.warnings.ccyb).toMatch(/above 2%/);
    expect(v.warnings.cet1).toMatch(/larger than RWA/);
  });

  it('gives no warnings for the reference bank', () => {
    expect(validate(REFERENCE_BANK).warnings).toEqual({});
  });

  it('passes the scenario mode through', () => {
    const v = validate({ ...REFERENCE_BANK, scenarioMode: 'modelled' });
    expect(v.ok && v.inputs.scenarioMode).toBe('modelled');
  });
});
