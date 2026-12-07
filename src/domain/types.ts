/** Output floor years available under the UK phase-in. */
export type FloorYear = 2027 | 2028 | 2029 | 2030;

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
  /** RWA change as a decimal (−0.5 to +1), applied to all RWA (decision D2). */
  scenario: number;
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
}

export type RawNumericField = Exclude<keyof RawInputs, 'year'>;

/** Validation can also flag the derived modelled RWA total. */
export type ErrorField = RawNumericField | 'modelledRwa';

export type FieldErrors = Partial<Record<ErrorField, string>>;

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
  /** Step 1 – credit + market + operational RWA, £bn. */
  modelledRwa: number;
  /** Output floor year used. */
  year: FloorYear;
  /** Step 2 – floor percentage for the year, as a decimal (0.725). */
  floorPct: number;
  /** Step 2 – floor percentage × standardised RWA, £bn. */
  floorAmount: number;
  /** Step 3 – max(modelled, floor) before the scenario, £bn. */
  flooredRwa: number;
  /** True when the floor is above modelled RWA (beyond the tolerance). */
  floorBinds: boolean;
  /** True when the floor equals modelled RWA (within tolerance): it is reached but adds nothing. */
  floorAtThreshold: boolean;
  /** RWA the floor adds before the scenario, £bn (0 if it does not bind). */
  floorUplift: number;
  /** Step 4 – scenario change as a decimal. */
  scenario: number;
  /** Step 4 – RWA after the floor and the scenario, £bn. This is the denominator of the ratio. */
  rwa: number;
  /** RWA the floor adds after the scenario, £bn. */
  floorUpliftAfterScenario: number;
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
  /** Step 8 – traffic-light status from unrounded headroom. */
  status: Status;
}
