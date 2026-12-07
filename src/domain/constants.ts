import type { FloorYear, RawInputs, Status } from './types';

/**
 * UK Basel 3.1 output floor phase-in, as PERCENT numbers (PRA).
 * Kept as whole/half percents and divided by 100 last, so that e.g. 70 × 100 / 100 is exactly 70
 * (in JavaScript 0.7 × 100 is 70.00000000000001).
 * Single source of truth – check against current PRA rules.
 */
export const FLOOR_PHASE_IN_PERCENT: Readonly<Record<FloorYear, number>> = {
  2027: 60,
  2028: 65,
  2029: 70,
  2030: 72.5,
};

export const FLOOR_YEARS: readonly FloorYear[] = [2027, 2028, 2029, 2030];

/** Fixed CET1 Pillar 1 minimum (decimal). */
export const PILLAR_1_MIN = 0.045;
/** Fixed capital conservation buffer (decimal). */
export const CAPITAL_CONSERVATION_BUFFER = 0.025;
/** Minimum share of Pillar 2A that must be met with CET1. */
export const P2A_CET1_SHARE = 0.5625;

/** Headroom at or above 0 but below this is "Close to requirement" (decision D3: 2pp). */
export const CLOSE_TO_REQUIREMENT_BAND = 0.02;

/** Input limits, in the units the user types (decision D7). */
export const LIMITS = {
  pillar2aMaxPct: 10,
  ccybMaxPct: 2.5,
  systemicMaxPct: 5,
  scenarioMinPct: -50,
  scenarioMaxPct: 100,
} as const;

/** Tolerance for floating-point comparisons (floor equality, zero headroom). */
export const EPSILON = 1e-9;

export const STATUS_LABELS: Readonly<Record<Status, string>> = {
  below: 'Below requirement',
  close: 'Close to requirement',
  above: 'Above requirement',
};

/** Reference (example) bank – preloaded on first visit (decision D6). */
export const REFERENCE_BANK: Readonly<RawInputs> = {
  cet1: '10',
  creditRwa: '55',
  marketRwa: '5',
  opRwa: '10',
  standardisedRwa: '100',
  year: 2030,
  pillar2a: '2',
  ccyb: '2',
  systemicBuffer: '0',
  scenario: '0',
  scenarioMode: 'all',
};

/** Blank form used by Reset (decision D6). Year and scenario keep sensible values. */
export const BLANK_INPUTS: Readonly<RawInputs> = {
  cet1: '',
  creditRwa: '',
  marketRwa: '',
  opRwa: '',
  standardisedRwa: '',
  year: 2030,
  pillar2a: '',
  ccyb: '',
  systemicBuffer: '',
  scenario: '0',
  scenarioMode: 'all',
};

/** Slider step for the RWA scenario, in percent. */
export const SCENARIO_STEP_PCT = 5;
