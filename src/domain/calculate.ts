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

/** Output floor amount: percent × amount ÷ 100, so exact values stay exact (70 × 100 / 100 = 70). */
const floorOf = (floorPercent: number, standardisedRwa: number) => (floorPercent * standardisedRwa) / 100;

/**
 * Runs calculation steps 1–8 on validated inputs (see validate.ts).
 * The scenario is applied BEFORE the floor, so the same formula works for both scenario modes:
 * in 'all' mode both RWA measures move (whether the floor binds is unchanged); in 'modelled' mode
 * only modelled RWA moves and the floor can start or stop binding.
 * Throws a RangeError if RWA would be zero or negative, which validation prevents.
 */
export function calculate(i: Inputs): Results {
  // Step 1 – modelled RWA
  const modelledRwa = i.creditRwa + i.marketRwa + i.opRwa;
  if (!(modelledRwa > 0)) throw new RangeError('Modelled RWA must be greater than 0');
  if (!(i.standardisedRwa > 0)) throw new RangeError('Standardised RWA must be greater than 0');
  if (!(1 + i.scenario > 0)) throw new RangeError('The scenario must leave RWA above 0');

  // Step 2 – scenario
  const factor = 1 + i.scenario;
  const modelledRwaAfter = modelledRwa * factor;
  const standardisedRwaAfter = i.scenarioMode === 'all' ? i.standardisedRwa * factor : i.standardisedRwa;

  // Step 3 – output floor
  const floorPercent = FLOOR_PHASE_IN_PERCENT[i.year];
  const floorPct = floorPercent / 100;
  const floorAmount = floorOf(floorPercent, standardisedRwaAfter);

  // Step 4 – floored RWA = max(modelled RWA, output floor), with a tolerance for equality
  const gap = floorAmount - modelledRwaAfter;
  const floorAtThreshold = Math.abs(gap) <= EPSILON;
  const floorBinds = gap > EPSILON;
  const rwa = floorBinds ? floorAmount : modelledRwaAfter;
  const floorUplift = floorBinds ? gap : 0;
  const floorBindsWithoutScenario = floorOf(floorPercent, i.standardisedRwa) - modelledRwa > EPSILON;

  // Step 5 – CET1 ratio
  const cet1Ratio = i.cet1 / rwa;

  // Step 6 – CET1 requirement (MDA threshold)
  const requirement = requirementLayers(i);

  // Step 7 – headroom in three forms
  const headroom = snap(cet1Ratio - requirement.total);
  const surplusCet1 = snap(i.cet1 - requirement.total * rwa);
  const supportableRwa = i.cet1 / requirement.total;
  const rwaCapacity = snap(supportableRwa - rwa);
  const rwaCapacityPct = rwaCapacity / rwa;
  const modelledRwaCapacity = supportableRwa + EPSILON >= floorAmount ? snap(supportableRwa - modelledRwaAfter) : null;

  // Step 8 – status
  const status = statusFromHeadroom(headroom);
  const belowMinimum = cet1Ratio < requirement.pillar1 + requirement.pillar2aCet1 - EPSILON;

  return {
    modelledRwa,
    scenario: i.scenario,
    scenarioMode: i.scenarioMode,
    modelledRwaAfter,
    standardisedRwaAfter,
    year: i.year,
    floorPct,
    floorAmount,
    rwa,
    floorBinds,
    floorAtThreshold,
    floorUplift,
    floorBindsWithoutScenario,
    cet1Ratio,
    requirement,
    headroom,
    surplusCet1,
    rwaCapacity,
    rwaCapacityPct,
    modelledRwaCapacity,
    status,
    belowMinimum,
  };
}
