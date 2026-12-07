import { describe, expect, it } from 'vitest';
import { calculate, requirementLayers, statusFromHeadroom } from './calculate';
import type { Inputs } from './types';

/** Reference bank from the brief, as validated Inputs (rates as decimals). */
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

const run = (overrides: Partial<Inputs> = {}) => calculate({ ...REF, ...overrides });

describe('T1 – reference bank', () => {
  const r = run();

  it('floors RWA at £72.5bn, adding £2.5bn', () => {
    expect(r.modelledRwa).toBe(70);
    expect(r.floorAmount).toBe(72.5);
    expect(r.floorBinds).toBe(true);
    expect(r.floorAtThreshold).toBe(false);
    expect(r.floorUplift).toBeCloseTo(2.5, 9);
    expect(r.rwa).toBe(72.5);
  });

  it('gives a CET1 ratio of 13.79% against a 10.125% requirement', () => {
    expect(r.cet1Ratio * 100).toBeCloseTo(13.7931, 4);
    expect(r.requirement.total * 100).toBeCloseTo(10.125, 9);
    expect(r.requirement.pillar2aCet1 * 100).toBeCloseTo(1.125, 9);
  });

  it('has 3.67pp headroom, £2.66bn surplus and £26.3bn (+36%) extra RWA capacity', () => {
    expect(r.headroom * 100).toBeCloseTo(3.668, 3);
    expect(r.surplusCet1).toBeCloseTo(2.659375, 6);
    expect(r.rwaCapacity).toBeCloseTo(26.2654, 4);
    expect(r.rwaCapacityPct * 100).toBeCloseTo(36.23, 2);
    expect(r.status).toBe('above');
  });

  it('keeps the three headroom forms consistent', () => {
    expect(r.surplusCet1).toBeCloseTo(r.headroom * r.rwa, 9);
    expect(r.rwaCapacity).toBeCloseTo(r.surplusCet1 / r.requirement.total, 9);
  });
});

describe('Output floor edge cases', () => {
  it('T2 – 2027: floor of £60bn does not bind', () => {
    const r = run({ year: 2027 });
    expect(r.floorAmount).toBe(60);
    expect(r.floorBinds).toBe(false);
    expect(r.floorUplift).toBe(0);
    expect(r.rwa).toBe(70);
    expect(r.cet1Ratio * 100).toBeCloseTo(14.2857, 4);
    expect(r.headroom * 100).toBeCloseTo(4.1607, 4);
    expect(r.surplusCet1).toBeCloseTo(2.9125, 6);
    expect(r.rwaCapacity).toBeCloseTo(28.7654, 4);
    expect(r.status).toBe('above');
  });

  it('T3 – 2029: floor exactly equals modelled RWA, so it is reached but does not bind', () => {
    const r = run({ year: 2029 });
    expect(r.floorAmount).toBe(70);
    expect(r.floorBinds).toBe(false);
    expect(r.floorAtThreshold).toBe(true);
    expect(r.floorUplift).toBe(0);
    expect(r.rwa).toBe(70);
  });

  it('T3b – treats floating-point noise at the threshold as equal', () => {
    // 72.5% × 96.551724137931… = 70 (to floating-point precision)
    const r = run({ standardisedRwa: 70 / 0.725 });
    expect(r.floorAtThreshold).toBe(true);
    expect(r.floorBinds).toBe(false);
    expect(r.rwa).toBe(70);
  });

  it('T4 – standardised RWA below modelled RWA: floor does not bind', () => {
    const r = run({ standardisedRwa: 80 });
    expect(r.floorAmount).toBeCloseTo(58, 9);
    expect(r.floorBinds).toBe(false);
    expect(r.rwa).toBe(70);
    expect(r.cet1Ratio * 100).toBeCloseTo(14.2857, 4);
  });

  it('T13 – applies the UK phase-in for each year', () => {
    expect(run({ year: 2027 }).floorPct).toBe(0.6);
    expect(run({ year: 2028 }).floorPct).toBe(0.65);
    expect(run({ year: 2029 }).floorPct).toBe(0.7);
    expect(run({ year: 2030 }).floorPct).toBe(0.725);
  });

  it('T5 – rejects zero RWA (validation normally stops this first)', () => {
    expect(() => run({ creditRwa: 0, marketRwa: 0, opRwa: 0 })).toThrow(RangeError);
    expect(() => run({ standardisedRwa: 0 })).toThrow(RangeError);
  });
});

describe('Scenario applied to all RWA', () => {
  it('T6 – +20%: RWA £87bn, headroom 1.37pp, Close to requirement', () => {
    const r = run({ scenario: 0.2 });
    expect(r.rwa).toBeCloseTo(87, 9);
    expect(r.floorBinds).toBe(true);
    expect(r.floorUplift).toBeCloseTo(3, 9);
    expect(r.cet1Ratio * 100).toBeCloseTo(11.4943, 4);
    expect(r.headroom * 100).toBeCloseTo(1.3693, 4);
    expect(r.surplusCet1).toBeCloseTo(1.19125, 6);
    expect(r.rwaCapacity).toBeCloseTo(11.7654, 4);
    expect(r.status).toBe('close');
  });

  it('T7 – +30%: headroom 0.49pp, Close to requirement', () => {
    const r = run({ scenario: 0.3 });
    expect(r.rwa).toBeCloseTo(94.25, 9);
    expect(r.cet1Ratio * 100).toBeCloseTo(10.6101, 4);
    expect(r.headroom * 100).toBeCloseTo(0.4851, 4);
    expect(r.surplusCet1).toBeCloseTo(0.4571875, 6);
    expect(r.status).toBe('close');
  });

  it('T8 – +40%: shortfall of £0.28bn, Below requirement', () => {
    const r = run({ scenario: 0.4 });
    expect(r.rwa).toBeCloseTo(101.5, 9);
    expect(r.cet1Ratio * 100).toBeCloseTo(9.8522, 4);
    expect(r.headroom * 100).toBeCloseTo(-0.2728, 4);
    expect(r.surplusCet1).toBeCloseTo(-0.276875, 6);
    expect(r.rwaCapacity).toBeCloseTo(-2.7346, 4);
    expect(r.status).toBe('below');
  });

  it('T9 – −50%: RWA £36.25bn, headroom 17.46pp', () => {
    const r = run({ scenario: -0.5 });
    expect(r.rwa).toBeCloseTo(36.25, 9);
    expect(r.cet1Ratio * 100).toBeCloseTo(27.5862, 4);
    expect(r.headroom * 100).toBeCloseTo(17.4612, 4);
    expect(r.surplusCet1).toBeCloseTo(6.3297, 4);
    expect(r.status).toBe('above');
  });
});

describe('Requirement and status', () => {
  it('T10 – P2A 3%, CCyB 0%, systemic 1% gives 9.6875%', () => {
    const req = requirementLayers({ pillar2a: 0.03, ccyb: 0, systemicBuffer: 0.01 });
    expect(req.total * 100).toBeCloseTo(9.6875, 9);
  });

  it('T11 – CET1 exactly at the requirement: 0 headroom counts as meeting it (Close)', () => {
    const r = run({ cet1: 0.10125 * 72.5 });
    expect(r.headroom).toBe(0);
    expect(r.surplusCet1).toBe(0);
    expect(r.status).toBe('close');
  });

  it('T12 – zero CET1: ratio 0%, Below requirement', () => {
    const r = run({ cet1: 0 });
    expect(r.cet1Ratio).toBe(0);
    expect(r.status).toBe('below');
  });

  it('uses 2pp as the Close/Above boundary', () => {
    expect(statusFromHeadroom(0.02)).toBe('above');
    expect(statusFromHeadroom(0.0199)).toBe('close');
    expect(statusFromHeadroom(0)).toBe('close');
    expect(statusFromHeadroom(-0.0001)).toBe('below');
  });
});

describe('Scenario applied to modelled RWA only', () => {
  const modelled = (scenario: number, overrides: Partial<Inputs> = {}) =>
    run({ scenario, scenarioMode: 'modelled', ...overrides });

  it('T17 – −20%: the floor absorbs the cut, so the ratio is unchanged at 13.79%', () => {
    const r = modelled(-0.2);
    expect(r.modelledRwaAfter).toBeCloseTo(56, 9);
    expect(r.floorAmount).toBe(72.5);
    expect(r.floorBinds).toBe(true);
    expect(r.floorUplift).toBeCloseTo(16.5, 9);
    expect(r.rwa).toBe(72.5);
    expect(r.cet1Ratio).toBeCloseTo(run().cet1Ratio, 12);
  });

  it('T18 – +10%: modelled RWA passes the floor, which stops binding', () => {
    const r = modelled(0.1);
    expect(r.modelledRwaAfter).toBeCloseTo(77, 9);
    expect(r.floorBinds).toBe(false);
    expect(r.floorBindsWithoutScenario).toBe(true);
    expect(r.rwa).toBeCloseTo(77, 9);
    expect(r.cet1Ratio * 100).toBeCloseTo(12.987, 3);
    expect(r.headroom * 100).toBeCloseTo(2.862, 3);
    expect(r.status).toBe('above');
  });

  it('T19 – modelled RWA exactly at the floor: reached, not binding', () => {
    const r = modelled(72.5 / 70 - 1);
    expect(r.floorAtThreshold).toBe(true);
    expect(r.floorBinds).toBe(false);
    expect(r.floorUplift).toBe(0);
  });

  it('T20 – with no scenario both modes give identical results', () => {
    const all = run();
    const mod = modelled(0);
    expect({ ...mod, scenarioMode: 'all' }).toEqual(all);
  });

  it('extra MODELLED RWA capacity includes the free room under a binding floor', () => {
    const r = modelled(0);
    // CET1 ÷ requirement = 98.77; modelled RWA 70 → £28.77bn, more than the £26.27bn total capacity
    expect(r.modelledRwaCapacity).toBeCloseTo(28.7654, 4);
    expect(r.rwaCapacity).toBeCloseTo(26.2654, 4);
  });

  it('extra modelled RWA capacity is null when the floor alone needs more CET1 than the bank has', () => {
    // CET1 £7bn supports 69.1 of RWA, below the 72.5 floor
    const r = modelled(0, { cet1: 7 });
    expect(r.modelledRwaCapacity).toBeNull();
    expect(r.status).toBe('below');
  });
});

describe('Minimum requirement', () => {
  it('flags a ratio below Pillar 1 + CET1 part of Pillar 2A', () => {
    // minimum = 4.5% + 1.125% = 5.625%; 4 / 72.5 = 5.52%
    expect(run({ cet1: 4 }).belowMinimum).toBe(true);
    expect(run({ cet1: 5 }).belowMinimum).toBe(false);
    expect(run().belowMinimum).toBe(false);
  });
});

describe('Properties', () => {
  it('T15 – the CET1 ratio falls as the scenario increases RWA', () => {
    const ratios = [-0.5, -0.25, 0, 0.25, 0.5, 1].map((s) => run({ scenario: s }).cet1Ratio);
    for (let k = 1; k < ratios.length; k++) expect(ratios[k]!).toBeLessThan(ratios[k - 1]!);
  });
});
