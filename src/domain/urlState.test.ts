import { describe, expect, it } from 'vitest';
import { REFERENCE_BANK } from './constants';
import { buildShareUrl, decodeShareParams, encodeShareParams, hashQuery } from './urlState';

describe('shareable links', () => {
  it('round-trips the inputs', () => {
    const raw = { ...REFERENCE_BANK, scenario: '-20', scenarioMode: 'modelled' as const, year: 2028 as const };
    expect(decodeShareParams(encodeShareParams(raw))).toEqual({ status: 'ok', raw });
  });

  it('builds a link to the Results page', () => {
    const url = buildShareUrl(REFERENCE_BANK, { origin: 'https://example.github.io', pathname: '/capitallens/' });
    expect(url).toBe(
      'https://example.github.io/capitallens/#/results?cet1=10&cr=55&mr=5&or=10&sa=100&p2a=2&ccyb=2&sys=0&s=0&y=2030&mode=all',
    );
  });

  it('extracts the query from a hash route', () => {
    expect(hashQuery('#/results?cet1=10&y=2030')).toBe('cet1=10&y=2030');
    expect(hashQuery('#/results')).toBe('');
    expect(hashQuery('')).toBe('');
  });

  it('reports "none" for a link without inputs', () => {
    expect(decodeShareParams('')).toEqual({ status: 'none' });
    expect(decodeShareParams('utm_source=x')).toEqual({ status: 'none' });
  });

  it('rejects the whole link if any value is missing or invalid', () => {
    const good = new URLSearchParams(encodeShareParams(REFERENCE_BANK));
    const without = new URLSearchParams(good);
    without.delete('cr');
    expect(decodeShareParams(without.toString()).status).toBe('invalid');

    for (const [k, v] of [
      ['cet1', '-5'],
      ['p2a', '50'],
      ['s', '500'],
      ['y', '2031'],
      ['mode', 'x'],
      ['cr', 'abc'],
    ]) {
      const bad = new URLSearchParams(good);
      bad.set(k!, v!);
      expect(decodeShareParams(bad.toString()).status, `${k}=${v}`).toBe('invalid');
    }
  });
});
