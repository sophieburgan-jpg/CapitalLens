import { describe, expect, it } from 'vitest';
import { calculate } from './calculate';
import { interpret } from './interpret';
import { buildSteps } from './steps';
import type { Inputs } from './types';

const REF: Inputs = {
  cet1: 10,
  creditRwa: 55,
  marketRwa: 5,
  opRwa: 10,
  standardisedRwa: 100,
  year: 2030,
  pillar2a: 0.02,
  ccyb: 0.02,
  systemicBuffer: 0,
  scenario: 0,
  scenarioMode: 'all',
};

const setup = (o: Partial<Inputs> = {}) => {
  const i = { ...REF, ...o };
  return { i, r: calculate(i) };
};

describe('buildSteps – reference bank', () => {
  const { i, r } = setup();
  const steps = buildSteps(i, r);

  it('has eight numbered steps in order', () => {
    expect(steps.map((s) => s.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('substitutes the numbers into each formula', () => {
    expect(steps[0]!.working[0]).toBe('£55bn + £5bn + £10bn');
    expect(steps[0]!.result).toBe('£70bn');
    expect(steps[1]!.result).toBe('No change');
    expect(steps[2]!.working[0]).toBe('72.5% × £100bn');
    expect(steps[3]!.working[0]).toBe('max(£70bn, £72.5bn)');
    expect(steps[3]!.result).toBe('£72.5bn: the floor binds and adds £2.5bn');
    expect(steps[4]!.working[0]).toBe('£10bn ÷ £72.5bn');
    expect(steps[4]!.result).toBe('13.79%');
    expect(steps[5]!.working[0]).toBe('4.5% + 56.25% × 2% + 2.5% + 2% + 0%');
    expect(steps[5]!.working[1]).toBe('= 4.5% + 1.125% + 2.5% + 2% + 0%');
    expect(steps[5]!.result).toBe('10.125%');
    expect(steps[6]!.working).toEqual([
      '13.79% − 10.125% = 3.67pp',
      '£10bn − 10.125% × £72.5bn = £2.66bn',
      '£10bn ÷ 10.125% − £72.5bn = £26.3bn',
    ]);
    expect(steps[7]!.result).toBe('Above requirement');
  });
});

describe('buildSteps – scenarios', () => {
  it('shows both RWA measures moving in all-RWA mode', () => {
    const { i, r } = setup({ scenario: 0.2 });
    expect(buildSteps(i, r)[1]!.working).toEqual(['Modelled: £70bn × (1 + 20%) = £84bn', 'Standardised: £100bn × (1 + 20%) = £120bn']);
  });

  it('keeps standardised RWA fixed in modelled-only mode', () => {
    const { i, r } = setup({ scenario: -0.2, scenarioMode: 'modelled' });
    expect(buildSteps(i, r)[1]!.working).toEqual(['Modelled: £70bn × (1 − 20%) = £56bn', 'Standardised: unchanged at £100bn']);
  });
});

describe('interpret', () => {
  it('reference bank: above requirement, floor binds, headroom in £bn', () => {
    const text = interpret(setup().r).join(' ');
    expect(text).toContain('13.79% is 3.67pp above its 10.125% requirement');
    expect(text).toContain('The output floor binds');
    expect(text).toContain('adds £2.5bn of RWA');
    expect(text).toContain('lose £2.66bn of CET1');
    expect(text).toContain('£26.3bn of extra RWA (+36%)');
    expect(text).toContain('adds £0.725bn of floored RWA');
  });

  it('T8 (+40%): below requirement, with the shortfall and distribution limits', () => {
    const text = interpret(setup({ scenario: 0.4 }).r).join(' ');
    expect(text).toContain('0.27pp below its 10.125% requirement');
    expect(text).toContain('£0.28bn more CET1');
    expect(text).toContain('limits on dividends');
    expect(text).not.toContain('below the minimum');
  });

  it('flags a ratio below the minimum, not just inside buffers', () => {
    expect(interpret(setup({ cet1: 4 }).r).join(' ')).toContain('below the minimum');
  });

  it('T17: a modelled-only cut is absorbed by the binding floor', () => {
    const text = interpret(setup({ scenario: -0.2, scenarioMode: 'modelled' }).r).join(' ');
    expect(text).toContain('cutting modelled RWA does not improve the ratio');
  });

  it('T18: says when the scenario stopped the floor binding', () => {
    const text = interpret(setup({ scenario: 0.1, scenarioMode: 'modelled' }).r).join(' ');
    expect(text).toContain('does not bind');
    expect(text).toContain('Without the scenario, the floor would bind.');
  });

  it('T3: floor exactly equal to modelled RWA', () => {
    expect(interpret(setup({ year: 2029 }).r).join(' ')).toContain('exactly equals the output floor');
  });

  it('T11: exactly at the requirement', () => {
    expect(interpret(setup({ cet1: 0.10125 * 72.5 }).r)[0]).toContain('exactly meets');
  });
});

describe('layerSegments', () => {
  it('reference bank: five non-zero parts that add up to the CET1 ratio', async () => {
    const { layerSegments } = await import('./chartData');
    const { r } = setup();
    const segs = layerSegments(r);
    expect(segs.map((s) => s.key)).toEqual(['pillar1', 'pillar2aCet1', 'conservationBuffer', 'ccyb', 'headroom']);
    expect(segs.reduce((a, s) => a + s.value, 0)).toBeCloseTo(r.cet1Ratio, 12);
    expect(segs.reduce((a, s) => a + s.amount, 0)).toBeCloseTo(10, 9);
  });

  it('leaves headroom out when the bank is below its requirement', async () => {
    const { layerSegments } = await import('./chartData');
    const segs = layerSegments(setup({ scenario: 0.4 }).r);
    expect(segs.some((s) => s.key === 'headroom')).toBe(false);
  });
});

describe('layerSegments – below requirement', () => {
  it('cuts the layers at the CET1 ratio, leaving a shortfall equal to minus the headroom', async () => {
    const { layerSegments } = await import('./chartData');
    const { r } = setup({ scenario: 0.4 });
    const segs = layerSegments(r);
    const covered = segs.reduce((a, s) => a + s.covered, 0);
    expect(covered).toBeCloseTo(r.cet1Ratio, 12);
    expect(r.requirement.total - covered).toBeCloseTo(-r.headroom, 12);
    const ccyb = segs.find((s) => s.key === 'ccyb')!;
    expect(ccyb.covered).toBeGreaterThan(0);
    expect(ccyb.covered).toBeLessThan(ccyb.value);
  });
});
