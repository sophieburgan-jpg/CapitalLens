/** Simplifications in the CapitalLens model, shown in the guide. */
export const LIMITATIONS: readonly { title: string; detail: string }[] = [
  {
    title: 'An educational model, not the full rules',
    detail:
      'CapitalLens simplifies the PRA’s Basel 3.1 rules to show how the main pieces fit together. It does not calculate RWA from individual exposures and should not be used for any real decision.',
  },
  {
    title: 'CET1 only',
    detail:
      'Only the CET1 requirement is modelled. Tier 1 and total capital requirements, the leverage ratio and MREL are not included.',
  },
  {
    title: 'Fixed share of Pillar 2A in CET1',
    detail:
      'Pillar 2A is assumed to be met with exactly the minimum 56.25% of CET1, with AT1 and Tier 2 covering the rest. A bank with less AT1 or Tier 2 would need more CET1.',
  },
  {
    title: 'Buffers simplified',
    detail:
      'The countercyclical buffer is a single UK rate, rather than a weighted average across the countries where a bank lends. The systemic buffer is one input, and the PRA buffer and management buffers are excluded.',
  },
  {
    title: 'Rates change over time',
    detail:
      'Pillar 2A is set for each bank and reviewed regularly. The UK countercyclical buffer is reviewed each quarter. Check current rates rather than relying on the example bank.',
  },
  {
    title: 'Output floor phase-in',
    detail:
      'The year-by-year floor percentages (60%, 65%, 70%, 72.5%) follow the PRA’s compressed UK transition, as set out in the PRA Rulebook instrument published with PS1/26 (Appendix 1, 20 January 2026). Any output floor adjustment for provisions is assumed to be zero.',
  },
  {
    title: 'Scenario keeps CET1 fixed',
    detail:
      'The RWA scenario changes only RWA. In reality, the events that move RWA (growth, a downturn, a model change) usually change profits, losses and so CET1 too.',
  },
  {
    title: 'Status thresholds are a convention',
    detail:
      'The 2-percentage-point “Close to requirement” band is a teaching convention, not a regulatory rule.',
  },
];
