/** Output floor years available under the UK phase-in. */
export type FloorYear = 2027 | 2028 | 2029 | 2030;

/**
 * What the RWA scenario changes:
 * - 'all': modelled AND standardised RWA move together (decision D2, the default);
 * - 'modelled': only modelled RWA moves, the output floor stays put (e.g. a model change).
 */
export type ScenarioMode = 'all' | 'modelled';

/**
 * Validated inputs used by the calculation engine.
 * Amounts are in £bn. All rates are DECIMALS (2% → 0.02).
 */
export interface Inputs {
  cet1: number;
  creditRwa: number;
  marketRwa: number;
  opRwa: number;
  standardisedRwa: number;
  year: FloorYear;
  pillar2a: number;
  ccyb: number;
  systemicBuffer: number;
  /** RWA change as a decimal (−0.5 to +1). */
  scenario: number;
  scenarioMode: ScenarioMode;
}

/**
 * Raw form state. Numeric fields are kept as strings so users can type freely
 * ("1.", ""). Percentage fields are entered as percent numbers ("2" means 2%).
 */
export interface RawInputs {
  cet1: string;
  creditRwa: string;
  marketRwa: string;
  opRwa: string;
  standardisedRwa: string;
  year: FloorYear;
  pillar2a: string;
  ccyb: string;
  systemicBuffer: string;
  scenario: string;
  scenarioMode: ScenarioMode;
}

export type RawNumericField = Exclude<keyof RawInputs, 'year' | 'scenarioMode'>;

/** Validation can also flag the derived modelled RWA total. */
export type ErrorField = RawNumericField | 'modelledRwa';

export type FieldErrors = Partial<Record<ErrorField, string>>;
/** Non-blocking notes about unusual (but allowed) inputs. */
export type FieldWarnings = Partial<Record<ErrorField, string>>;

export type Status = 'below' | 'close' | 'above';

/** CET1 requirement (MDA threshold) split into its layers, as decimals. */
export interface RequirementLayers {
  pillar1: number;
  pillar2aCet1: number;
  conservationBuffer: number;
  ccyb: number;
  systemicBuffer: number;
  total: number;
}

/** All results are UNROUNDED. Rounding happens only in the formatting layer. */
export interface Results {
  /** Step 1 – credit + market + operational RWA before the scenario, £bn. */
  modelledRwa: number;
  /** Step 2 – scenario change as a decimal, and what it applies to. */
  scenario: number;
  scenarioMode: ScenarioMode;
  /** Step 2 – modelled and standardised RWA after the scenario, £bn. */
  modelledRwaAfter: number;
  standardisedRwaAfter: number;
  /** Output floor year used. */
  year: FloorYear;
  /** Step 3 – floor percentage for the year, as a decimal (0.725). */
  floorPct: number;
  /** Step 3 – floor percentage × standardised RWA after the scenario, £bn. */
  floorAmount: number;
  /** Step 4 – max(modelled, floor) after the scenario, £bn. The denominator of the ratio. */
  rwa: number;
  /** True when the floor is above modelled RWA (beyond the tolerance). */
  floorBinds: boolean;
  /** True when the floor equals modelled RWA (within tolerance): it is reached but adds nothing. */
  floorAtThreshold: boolean;
  /** RWA the floor adds, £bn (0 if it does not bind). */
  floorUplift: number;
  /** Whether the floor would bind with no scenario – shows when a scenario changes the picture. */
  floorBindsWithoutScenario: boolean;
  /** Step 5 – CET1 ÷ RWA, decimal. */
  cet1Ratio: number;
  /** Step 6 – CET1 requirement layers, decimals. */
  requirement: RequirementLayers;
  /** Step 7a – CET1 ratio minus requirement, decimal (0.0367 = 3.67pp). */
  headroom: number;
  /** Step 7b – CET1 above (negative: below) the requirement, £bn. */
  surplusCet1: number;
  /** Step 7c – extra total RWA (after the floor) before CET1 falls to the requirement, £bn. Negative = reduction needed. */
  rwaCapacity: number;
  /** Step 7c – rwaCapacity ÷ RWA, decimal. */
  rwaCapacityPct: number;
  /**
   * Extra MODELLED RWA (standardised RWA unchanged) before CET1 falls to the requirement, £bn.
   * Includes any room below a binding floor. Null when the floor alone already needs more CET1
   * than the bank has, so no change in modelled RWA can restore headroom.
   */
  modelledRwaCapacity: number | null;
  /** Step 8 – traffic-light status from unrounded headroom. */
  status: Status;
  /** True when CET1 is below Pillar 1 + the CET1 part of Pillar 2A (the minimum, before buffers). */
  belowMinimum: boolean;
}
