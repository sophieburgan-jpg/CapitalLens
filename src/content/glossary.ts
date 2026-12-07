export interface GlossaryEntry {
  term: string;
  /** Other names and abbreviations, used by the search. */
  aliases?: string[];
  definition: string;
}

/** Glossary for the Basel 3.1 guide, in alphabetical order. */
export const GLOSSARY: readonly GlossaryEntry[] = [
  {
    term: 'Additional Tier 1 (AT1)',
    aliases: ['AT1', 'CoCos', 'contingent convertible'],
    definition:
      'Capital instruments, usually perpetual bonds, that convert into shares or are written down if a bank’s CET1 ratio falls below a trigger. AT1 can meet part of Pillar 2A and counts towards Tier 1 capital, but not towards the CET1 requirement. Its coupons can be cancelled and are restricted under the MDA rules.',
  },
  {
    term: 'Basel 3.1',
    aliases: ['Basel III final', 'Basel IV', 'finalising post-crisis reforms'],
    definition:
      'The UK name for the final set of Basel III reforms agreed by the Basel Committee in 2017. It revises how RWA are calculated, limits the use of internal models and introduces the output floor. The PRA applies it from 1 January 2027, with transitional arrangements ending on 1 January 2030.',
  },
  {
    term: 'Capital conservation buffer (CCB)',
    aliases: ['CCB', 'conservation buffer'],
    definition:
      'A buffer of 2.5% of RWA that every bank must hold in CET1 on top of its minimum requirement. It can be used in a stress, but while a bank is inside it, MDA restrictions on distributions apply.',
  },
  {
    term: 'CET1 ratio',
    aliases: ['common equity tier 1 ratio', 'capital ratio'],
    definition:
      'CET1 capital divided by risk-weighted assets. The main measure of a bank’s solvency. In CapitalLens it is CET1 ÷ floored RWA.',
  },
  {
    term: 'CET1 requirement',
    aliases: ['MDA threshold', 'combined requirement'],
    definition:
      'In CapitalLens, the CET1 ratio a bank must hold to avoid MDA restrictions: Pillar 1 (4.5%) + 56.25% of Pillar 2A + the capital conservation buffer (2.5%) + the countercyclical buffer + any systemic buffer.',
  },
  {
    term: 'Common Equity Tier 1 (CET1)',
    aliases: ['CET1', 'core equity', 'common equity'],
    definition:
      'The highest-quality regulatory capital: mainly ordinary shares and retained earnings, after deductions such as goodwill, other intangible assets and certain deferred tax assets. It absorbs losses while the bank is still a going concern.',
  },
  {
    term: 'Countercyclical capital buffer (CCyB)',
    aliases: ['CCyB', 'countercyclical buffer'],
    definition:
      'A buffer set by the Bank of England’s Financial Policy Committee for UK exposures. It is raised when risks are building up in the financial system and can be cut, even to zero, in a stress so that banks can keep lending. Each bank’s rate is a weighted average of the rates in the countries where it has exposures; CapitalLens uses a single UK rate.',
  },
  {
    term: 'Credit risk',
    aliases: ['default risk'],
    definition:
      'The risk of loss if a borrower or counterparty fails to pay. It is normally by far the largest part of a bank’s RWA.',
  },
  {
    term: 'Financial Policy Committee (FPC)',
    aliases: ['FPC'],
    definition:
      'The Bank of England committee responsible for the stability of the UK financial system as a whole. Among other tools, it sets the UK countercyclical capital buffer rate, which it reviews each quarter.',
  },
  {
    term: 'Floored RWA',
    aliases: ['total RWA', 'TREA', 'total risk exposure amount'],
    definition:
      'The RWA a bank must use once the output floor is applied: the higher of modelled RWA and the floor percentage × standardised RWA.',
  },
  {
    term: 'Headroom',
    aliases: ['buffer above requirement', 'surplus', 'management buffer'],
    definition:
      'How far a bank’s CET1 ratio is above its requirement. CapitalLens shows it in percentage points, as surplus CET1 in £bn, and as extra RWA capacity in £bn.',
  },
  {
    term: 'Internal ratings-based approach (IRB)',
    aliases: ['IRB', 'A-IRB', 'F-IRB', 'advanced IRB', 'foundation IRB', 'internal models'],
    definition:
      'The approach that lets a bank, with PRA approval, use its own estimates of risk (such as the probability of default) to set credit risk weights. Basel 3.1 restricts it for some exposures (equity, and some lending to banks and large corporates) and adds minimum values, or input floors, for model parameters.',
  },
  {
    term: 'Leverage ratio',
    aliases: ['leverage'],
    definition:
      'Tier 1 capital divided by total exposures, with no risk weighting. A separate backstop to risk-based requirements. It is not modelled in CapitalLens.',
  },
  {
    term: 'Management buffer',
    aliases: ['internal buffer', 'target ratio'],
    definition:
      'Extra capital a bank chooses to hold above its regulatory requirements, so normal volatility does not push it into its buffers. Its size is set by each bank, not by regulation.',
  },
  {
    term: 'Market risk',
    aliases: ['trading book', 'FRTB', 'fundamental review of the trading book'],
    definition:
      'The risk of losses on trading positions from movements in market prices, such as interest rates, exchange rates and share prices. Basel 3.1 replaces the market risk rules with the Fundamental Review of the Trading Book (FRTB).',
  },
  {
    term: 'Maximum distributable amount (MDA)',
    aliases: ['MDA', 'MDA restrictions', 'distribution restrictions'],
    definition:
      'The limit on dividends, bonuses and AT1 coupons that applies automatically when a bank’s CET1 ratio is below its combined buffer requirement. The deeper into its buffers, the smaller the share of profits it may distribute.',
  },
  {
    term: 'Modelled RWA',
    aliases: ['un-floored RWA', 'U-TREA'],
    definition:
      'In CapitalLens, the RWA the bank actually calculates: using its approved internal models where it has them and the standardised approaches elsewhere, before the output floor is applied. The sum of credit, market and operational risk RWA.',
  },
  {
    term: 'Operational risk',
    aliases: ['op risk', 'SMA'],
    definition:
      'The risk of loss from failed processes, people or systems, or from external events such as fraud or cyber attacks. Under Basel 3.1 it is always calculated with a standardised approach; internal models are no longer allowed.',
  },
  {
    term: 'Output floor',
    aliases: ['floor', 'capital floor'],
    definition:
      'A limit on how much internal models can reduce RWA. Total RWA cannot be lower than a set percentage of the RWA calculated with the standardised approaches only. In the UK it rises from 60% in 2027 to 72.5% from 2030.',
  },
  {
    term: 'Pillar 1',
    aliases: ['minimum requirement', 'P1'],
    definition:
      'The minimum capital requirement that applies to every bank. For CET1 it is 4.5% of RWA.',
  },
  {
    term: 'Pillar 2A',
    aliases: ['P2A', 'total capital requirement', 'TCR'],
    definition:
      'An extra, bank-specific minimum set by the PRA for risks that Pillar 1 underestimates or misses, such as interest rate risk in the banking book, pension risk or concentration risk. At least 56.25% must be met with CET1.',
  },
  {
    term: 'PRA buffer',
    aliases: ['Pillar 2B', 'P2B'],
    definition:
      'A confidential, bank-specific buffer set by the PRA, mainly based on stress test results. It sits above the combined buffer and is not public, so CapitalLens does not include it.',
  },
  {
    term: 'Prudential Regulation Authority (PRA)',
    aliases: ['PRA', 'regulator'],
    definition:
      'The part of the Bank of England that regulates and supervises banks, building societies, insurers and major investment firms in the UK. It writes the UK Basel 3.1 rules.',
  },
  {
    term: 'Risk weight',
    aliases: ['risk weighting'],
    definition:
      'The percentage by which an exposure is multiplied to give its RWA. A 0% weight (for example, some UK government debt) adds no RWA; a 100% weight adds the full amount.',
  },
  {
    term: 'Risk-weighted assets (RWA)',
    aliases: ['RWA', 'RWAs', 'risk exposure amount'],
    definition:
      'A bank’s exposures adjusted for risk, across credit, market and operational risk. Capital requirements are set as a percentage of RWA.',
  },
  {
    term: 'Standardised approach',
    aliases: ['SA', 'standardised RWA', 'S-TREA'],
    definition:
      'The regulator’s set of fixed risk weights and formulas, used by banks without model approval. Under Basel 3.1, banks that use models must also calculate standardised RWA for every risk type, for the output floor.',
  },
  {
    term: 'Systemic buffer',
    aliases: ['O-SII buffer', 'G-SII buffer', 'systemic risk buffer', 'SRB'],
    definition:
      'An extra CET1 buffer for banks whose failure would harm the wider financial system, such as global systemically important banks (G-SIIs) or other systemically important institutions (O-SIIs). CapitalLens takes a single rate.',
  },
  {
    term: 'Tier 2',
    aliases: ['T2', 'subordinated debt'],
    definition:
      'Lower-quality capital, mainly subordinated debt, that absorbs losses if a bank fails. It can meet part of Pillar 2A and counts towards total capital, but not towards CET1.',
  },
  {
    term: 'Transitional arrangements',
    aliases: ['phase-in', 'transition'],
    definition:
      'Rules that introduce a requirement gradually. For the UK output floor the percentage rises each year: 60% (2027), 65% (2028), 70% (2029) and 72.5% (from 2030).',
  },
];

/** Lower case, accents removed, spacing collapsed. */
const normalise = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

/** Letters and digits only, so "CET 1", "cet-1" and "CET1" all match. */
const compact = (s: string) => normalise(s).replace(/[^a-z0-9]/g, '');

/**
 * Filters the glossary. A match in the term or an alias ranks above a match in the definition.
 * Matching ignores case, accents and spacing/punctuation in terms. An empty query returns everything.
 */
export function searchGlossary(query: string, entries: readonly GlossaryEntry[] = GLOSSARY): GlossaryEntry[] {
  const q = normalise(query);
  if (q === '') return [...entries];
  const qc = compact(q);
  const termHits: GlossaryEntry[] = [];
  const defHits: GlossaryEntry[] = [];
  for (const e of entries) {
    const names = [e.term, ...(e.aliases ?? [])];
    if (qc !== '' && names.some((n) => compact(n).includes(qc))) termHits.push(e);
    else if (normalise(e.definition).includes(q)) defHits.push(e);
  }
  return [...termHits, ...defHits];
}
