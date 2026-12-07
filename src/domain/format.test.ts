import { describe, expect, it } from 'vitest';
import { formatBn, formatChangePct, formatPct, formatPp, formatRequirement } from './format';

describe('format (T16)', () => {
  it('formats the reference results', () => {
    expect(formatPct(10 / 72.5)).toBe('13.79%');
    expect(formatRequirement(0.10125)).toBe('10.125%');
    expect(formatPp(10 / 72.5 - 0.10125)).toBe('3.67pp');
    expect(formatBn(2.659375)).toBe('£2.66bn');
    expect(formatBn(26.2654, 1)).toBe('£26.3bn');
    expect(formatChangePct(0.3623, 0)).toBe('+36%');
  });

  it('trims trailing zeros on the requirement', () => {
    expect(formatRequirement(0.1)).toBe('10%');
    expect(formatRequirement(0.0975)).toBe('9.75%');
  });

  it('uses a true minus sign for negatives', () => {
    expect(formatPp(-0.0027)).toBe('−0.27pp');
    expect(formatBn(-0.276875)).toBe('−£0.28bn');
    expect(formatChangePct(-0.027, 0)).toBe('−3%');
  });

  it('never shows a negative zero', () => {
    expect(formatPp(-0.00001)).toBe('0.00pp');
    expect(formatBn(-0.001)).toBe('£0.00bn');
  });
});
