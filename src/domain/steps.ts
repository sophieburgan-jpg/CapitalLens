import { CLOSE_TO_REQUIREMENT_BAND, STATUS_LABELS } from './constants';
import { formatAmount, formatBn, formatPct, formatPp, formatRequirement as formatRate } from './format';
import type { Inputs, Results } from './types';

export interface CalcStep {
  n: number;
  title: string;
  /** The formula in words. */
  formula: string;
  /** The formula with this bank's numbers substituted, one line per calculation. */
  working: string[];
  /** The result of the step. */
  result: string;
  /** Plain-English explanation shown in Learning mode. */
  learn: string;
}

/** "× (1 + 20%)" or "× (1 − 20%)". */
const scenarioFactor = (s: number) => `× (1 ${s < 0 ? '−' : '+'} ${formatRate(Math.abs(s))})`;

/** Builds the eight numbered calculation steps shown on the Results page. */
export function buildSteps(i: Inputs, r: Results): CalcStep[] {
  const req = r.requirement;
  const s = r.scenario;

  const scenarioWorking =
    s === 0
      ? ['No scenario: RWA unchanged.']
      : r.scenarioMode === 'all'
        ? [
            `Modelled: ${formatAmount(r.modelledRwa)} ${scenarioFactor(s)} = ${formatAmount(r.modelledRwaAfter)}`,
            `Standardised: ${formatAmount(i.standardisedRwa)} ${scenarioFactor(s)} = ${formatAmount(r.standardisedRwaAfter)}`,
          ]
        : [
            `Modelled: ${formatAmount(r.modelledRwa)} ${scenarioFactor(s)} = ${formatAmount(r.modelledRwaAfter)}`,
            `Standardised: unchanged at ${formatAmount(r.standardisedRwaAfter)}`,
          ];

  const floorResult = r.floorBinds
    ? `${formatAmount(r.rwa)}: the floor binds and adds ${formatAmount(r.floorUplift)}`
    : r.floorAtThreshold
      ? `${formatAmount(r.rwa)}: the floor equals modelled RWA and adds nothing`
      : `${formatAmount(r.rwa)}: the floor does not bind`;

  const statusWorking =
    r.status === 'below'
      ? `${formatPp(r.headroom)} is below 0pp`
      : r.status === 'close'
        ? `${formatPp(r.headroom)} is between 0pp and ${formatPp(CLOSE_TO_REQUIREMENT_BAND)}`
        : `${formatPp(r.headroom)} is ${formatPp(CLOSE_TO_REQUIREMENT_BAND)} or more`;

  return [
    {
      n: 1,
      title: 'Modelled RWA',
      formula: 'Credit risk RWA + market risk RWA + operational risk RWA',
      working: [`${formatAmount(i.creditRwa)} + ${formatAmount(i.marketRwa)} + ${formatAmount(i.opRwa)}`],
      result: formatAmount(r.modelledRwa),
      learn:
        'Total RWA is the sum of the three Pillar 1 risk types. Credit risk covers losses if borrowers or counterparties default and is normally by far the largest part. Market risk covers losses on trading positions. Operational risk covers losses from failed processes, people or systems, or external events.',
    },
    {
      n: 2,
      title: 'RWA scenario',
      formula:
        r.scenarioMode === 'all'
          ? 'Modelled RWA and standardised RWA × (1 + scenario %)'
          : 'Modelled RWA × (1 + scenario %); standardised RWA unchanged',
      working: scenarioWorking,
      result: s === 0 ? 'No change' : `${formatAmount(r.modelledRwaAfter)} modelled RWA`,
      learn:
        r.scenarioMode === 'all'
          ? 'Balance-sheet growth or shrinkage changes modelled and standardised RWA together. Because both move by the same percentage, the scenario cannot change whether the floor binds; it only scales every RWA figure. CET1 is held constant.'
          : 'A change to the bank’s internal models moves modelled RWA but not standardised RWA, so the output floor stays where it is. That means the scenario can make the floor start or stop binding. CET1 is held constant.',
    },
    {
      n: 3,
      title: 'Output floor',
      formula: `Floor % for ${r.year} × standardised RWA`,
      working: [`${formatRate(r.floorPct)} × ${formatAmount(r.standardisedRwaAfter)}`],
      result: formatAmount(r.floorAmount),
      learn: `In ${r.year} the floor is ${formatRate(r.floorPct)}, so modelled RWA can be up to ${formatRate(1 - r.floorPct)} below standardised RWA before the floor binds. The UK phase-in raises the floor each year: 60% in 2027, 65% in 2028, 70% in 2029 and 72.5% from 2030. The same modelled RWA can therefore be unaffected in 2027 but floored in 2030.`,
    },
    {
      n: 4,
      title: 'Floored RWA',
      formula: 'The higher of modelled RWA and the output floor',
      working: [`max(${formatAmount(r.modelledRwaAfter)}, ${formatAmount(r.floorAmount)})`],
      result: floorResult,
      learn: r.floorBinds
        ? `Taking the higher figure means the floor can only ever increase RWA, never reduce it. Here it binds: the bank must hold capital against ${formatAmount(r.floorUplift)} of extra RWA that exists only because of the floor.`
        : 'Taking the higher figure means the floor can only ever increase RWA, never reduce it. Here it does not bind, so the bank’s own modelled RWA is used unchanged.',
    },
    {
      n: 5,
      title: 'CET1 ratio',
      formula: 'CET1 capital ÷ floored RWA',
      working: [`${formatAmount(i.cet1)} ÷ ${formatAmount(r.rwa)}`],
      result: formatPct(r.cet1Ratio),
      learn:
        'The CET1 ratio is the main measure of a bank’s solvency: loss-absorbing capital per £1 of risk-weighted assets. It falls if capital falls (losses, dividends, buybacks) or if RWA rises (growth, riskier assets, model changes or a binding floor).',
    },
    {
      n: 6,
      title: 'CET1 requirement',
      formula: 'Pillar 1 (4.5%) + 56.25% × Pillar 2A + conservation buffer (2.5%) + CCyB + systemic buffer',
      working: [
        `4.5% + 56.25% × ${formatRate(i.pillar2a)} + 2.5% + ${formatRate(req.ccyb)} + ${formatRate(req.systemicBuffer)}`,
        `= 4.5% + ${formatRate(req.pillar2aCet1)} + 2.5% + ${formatRate(req.ccyb)} + ${formatRate(req.systemicBuffer)}`,
      ],
      result: formatRate(req.total),
      learn: `Only 56.25% of Pillar 2A has to be met with CET1; the rest can be AT1 or Tier 2. That is why ${formatRate(i.pillar2a)} of Pillar 2A adds only ${formatRate(req.pillar2aCet1)} here. The total is the MDA (maximum distributable amount) threshold: if the CET1 ratio falls below it, automatic limits on dividends, bonuses and AT1 coupons apply.`,
    },
    {
      n: 7,
      title: 'Headroom',
      formula: 'Three views of the same gap: ratio − requirement; CET1 − requirement × RWA; CET1 ÷ requirement − RWA',
      working: [
        `${formatPct(r.cet1Ratio)} − ${formatRate(req.total)} = ${formatPp(r.headroom)}`,
        `${formatAmount(i.cet1)} − ${formatRate(req.total)} × ${formatAmount(r.rwa)} = ${formatBn(r.surplusCet1)}`,
        `${formatAmount(i.cet1)} ÷ ${formatRate(req.total)} − ${formatAmount(r.rwa)} = ${formatBn(r.rwaCapacity, 1)}`,
      ],
      result: `${formatPp(r.headroom)} · ${formatBn(r.surplusCet1)} CET1 · ${formatBn(r.rwaCapacity, 1)} RWA`,
      learn:
        'All three lines measure the same gap. The first in percentage points of RWA. The second as £bn of CET1 the bank could lose with RWA unchanged. The third as £bn of extra total RWA (after the floor) it could take on with CET1 unchanged. Dividing by the requirement turns a CET1 surplus into RWA capacity.',
    },
    {
      n: 8,
      title: 'Status',
      formula: `Below 0pp: ${STATUS_LABELS.below}; 0 to 2pp: ${STATUS_LABELS.close}; 2pp or more: ${STATUS_LABELS.above}`,
      working: [statusWorking],
      result: STATUS_LABELS[r.status],
      learn:
        'The 2pp amber band is a convention of this calculator, not a regulatory rule. In practice each bank sets its own management buffer above the MDA threshold, often a few percentage points. “Above requirement” is not the same as “safe”: the PRA buffer, stress tests and the leverage ratio are not modelled here.',
    },
  ];
}
