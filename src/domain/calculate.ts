import {
  CAPITAL_CONSERVATION_BUFFER,
  CLOSE_TO_REQUIREMENT_BAND,
  EPSILON,
  FLOOR_PHASE_IN_PERCENT,
  P2A_CET1_SHARE,
  PILLAR_1_MIN,
} from './constants';
import type { Inputs, RequirementLayers, Results, Status } from './types';

/** Snap floating-point noise around zero to exactly zero. */
const snap = (x: number): number => (Math.abs(x) < EPSILON ? 0 : x);

/** Step 6 – CET1 requirement (MDA threshold) and its layers. */
export function requirementLayers(i: Pick<Inputs, 'pillar2a' | 'ccyb' | 'systemicBuffer'>): RequirementLayers {
  const pillar1 = PILLAR_1_MIN;
  const pillar2aCet1 = P2A_CET1_SHARE * i.pillar2a;
  const conservationBuffer = CAPITAL_CONSERVATION_BUFFER;
  const total = pillar1 + pillar2aCet1 + conservationBuffer + i.ccyb + i.systemicBuffer;
  return { pillar1, pillar2aCet1, conservationBuffer, ccyb: i.ccyb, systemicBuffer: i.systemicBuffer, total };
}

/**
 * Step 8 – traffic-light status from UNROUNDED headroom (decimal).
 * Exactly zero headroom meets the requirement, so it is "close", not "below".
 */
export function statusFromHeadroom(headroom: number): Status {
  if (headroom < -EPSILON) return 'below';
  if (headroom < CLOSE_TO_REQUIREMENT_BAND - EPSILON) return 'close';
  return 'above';
}

/**
 * Runs calculation steps 1–8 on validated inputs (see validate.ts).
 * Throws a RangeError if RWA would be zero or negative, which validation prevents.
 */
export function calculate(i: Inputs): Results {
  // Step 1 – modelled RWA
  const modelledRwa = i.creditRwa + i.marketRwa + i.opRwa;
  if (!(modelledRwa > 0)) throw new RangeError('Modelled RWA must be greater than 0');
  if (!(i.standardisedRwa > 0)) throw new RangeError('Standardised RWA must be greater than 0');
  if (!(1 + i.scenario > 0)) throw new RangeError('The scenario must leave RWA above 0');

  // Step 2 – output floor (percent × amount ÷ 100, to keep exact values exact)
  const floorPercent = FLOOR_PHASE_IN_PERCENT[i.year];
  const floorPct = floorPercent / 100;
  const floorAmount = (floorPercent * i.standardisedRwa) / 100;

  // Step 3 – floored RWA = max(modelled RWA, output floor), with a tolerance for equality
  const gap = floorAmount - modelledRwa;
  const floorAtThreshold = Math.abs(gap) <= EPSILON;
  const floorBinds = gap > EPSILON;
  const flooredRwa = floorBinds ? floorAmount : modelledRwa;
  const floorUplift = floorBinds ? gap : 0;

  // Step 4 – scenario scales modelled AND standardised RWA equally, so whether the floor binds is unchanged
  const rwa = flooredRwa * (1 + i.scenario);
  const floorUpliftAfterScenario = floorUplift * (1 + i.scenario);

  // Step 5 – CET1 ratio
  const cet1Ratio = i.cet1 / rwa;

  // Step 6 – CET1 requirement (MDA threshold)
  const requirement = requirementLayers(i);

  // Step 7 – headroom in three forms
  const headroom = snap(cet1Ratio - requirement.total);
  const surplusCet1 = snap(i.cet1 - requirement.total * rwa);
  const rwaCapacity = snap(i.cet1 / requirement.total - rwa);
  const rwaCapacityPct = rwaCapacity / rwa;

  // Step 8 – status
  const status = statusFromHeadroom(headroom);

  return {
    modelledRwa,
    year: i.year,
    floorPct,
    floorAmount,
    flooredRwa,
    floorBinds,
    floorAtThreshold,
    floorUplift,
    scenario: i.scenario,
    rwa,
    floorUpliftAfterScenario,
    cet1Ratio,
    requirement,
    headroom,
    surplusCet1,
    rwaCapacity,
    rwaCapacityPct,
    status,
  };
}
