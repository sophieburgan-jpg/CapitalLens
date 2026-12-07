import { formatAmount, formatBn, formatChangePct, formatPct, formatPp, formatRequirement } from './format';
import type { Results } from './types';

/**
 * Rule-based plain-English interpretation of the results. Every sentence is chosen
 * from fixed rules, so the same inputs always give the same text.
 */
export function interpret(r: Results): string[] {
  const ratio = formatPct(r.cet1Ratio);
  const req = formatRequirement(r.requirement.total);
  const out: string[] = [];

  // 1. Where the bank stands
  if (r.status === 'below') {
    out.push(
      `The bank’s CET1 ratio of ${ratio} is ${formatPp(Math.abs(r.headroom))} below its ${req} requirement. It would need about ${formatBn(Math.abs(r.surplusCet1))} more CET1, or ${formatBn(Math.abs(r.rwaCapacity), 1)} less RWA, to get back to it. Until then it would face automatic limits on dividends, bonuses and AT1 coupons.`,
    );
    if (r.belowMinimum) {
      out.push(
        'The ratio is also below the minimum (Pillar 1 plus the CET1 part of Pillar 2A), not just inside its buffers. That is far more serious and would prompt urgent supervisory action.',
      );
    }
  } else if (r.status === 'close') {
    out.push(
      r.headroom === 0
        ? `The bank’s CET1 ratio of ${ratio} exactly meets its ${req} requirement, with no headroom to spare.`
        : `The bank’s CET1 ratio of ${ratio} meets its ${req} requirement, but only by ${formatPp(r.headroom)}. A small rise in RWA or a modest loss could take it below.`,
    );
  } else {
    out.push(`The bank’s CET1 ratio of ${ratio} is ${formatPp(r.headroom)} above its ${req} requirement.`);
  }

  // 2. The output floor
  const scenarioChangedFloor = r.scenario !== 0 && r.floorBinds !== r.floorBindsWithoutScenario;
  if (r.floorBinds) {
    out.push(
      `The output floor binds: ${formatRequirement(r.floorPct)} of standardised RWA (${formatAmount(r.floorAmount)}) is higher than modelled RWA (${formatAmount(r.modelledRwaAfter)}), so it adds ${formatAmount(r.floorUplift)} of RWA and lowers the ratio.` +
        (scenarioChangedFloor ? ' Without the scenario, the floor would not bind.' : ''),
    );
    if (r.scenarioMode === 'modelled' && r.scenario < 0) {
      out.push(
        'Because the floor binds, cutting modelled RWA does not improve the ratio: the bank is measured against the floor instead.',
      );
    }
  } else if (r.floorAtThreshold) {
    out.push('Modelled RWA exactly equals the output floor, so the floor is reached but adds nothing. Any fall in modelled RWA would make it bind.');
  } else {
    out.push(
      `The output floor (${formatAmount(r.floorAmount)}) is below modelled RWA, so it does not bind and has no effect on the ratio.` +
        (scenarioChangedFloor ? ' Without the scenario, the floor would bind.' : ''),
    );
  }

  // 3. What the headroom means in £bn
  if (r.status !== 'below' && r.headroom > 0) {
    out.push(
      `In money terms, the bank could lose ${formatBn(r.surplusCet1)} of CET1, or take on ${formatBn(r.rwaCapacity, 1)} of extra RWA (${formatChangePct(r.rwaCapacityPct, 0)}), before reaching its requirement. The RWA figure is after the output floor.`,
    );
    if (r.floorBinds) {
      out.push(
        `While the floor binds, growth in modelled RWA is partly absorbed by the floor, but every £1bn of extra standardised RWA adds £${Number(r.floorPct.toFixed(4))}bn of floored RWA.`,
      );
    }
  }

  // 4. Scenario summary
  if (r.scenario !== 0) {
    out.push(
      r.scenarioMode === 'all'
        ? `This includes a ${formatChangePct(r.scenario)} change in all RWA.`
        : `This includes a ${formatChangePct(r.scenario)} change in modelled RWA only, with standardised RWA unchanged.`,
    );
  }

  return out;
}
