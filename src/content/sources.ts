export interface Source {
  title: string;
  publisher: string;
  url: string;
  note: string;
}

/** Date the sources and rates below were last checked. Update when they are re-checked. */
export const SOURCES_CHECKED = '7 December 2026';

export const SOURCES: readonly Source[] = [
  {
    title: 'PRA Rulebook: CRR Firms: (CRR) Instrument 2026 (PS1/26, Appendix 1)',
    publisher: 'Prudential Regulation Authority, 20 January 2026',
    url: 'https://www.bankofengland.co.uk/-/media/boe/files/prudential-regulation/policy-statement/2026/january/ps126app1.pdf',
    note: 'The final Basel 3.1 rules instrument. Source of the UK output floor phase-in used here: 60% (2027), 65% (2028), 70% (2029) and 72.5% (from 2030).',
  },
  {
    title: 'Implementation of Basel 3.1: Final rules (PS1/26)',
    publisher: 'Bank of England, January 2026',
    url: 'https://www.bankofengland.co.uk/prudential-regulation/publication/2026/january/implementation-of-the-basel-3-1-final-rules-policy-statement',
    note: 'The policy statement that publishes the final rules, with all its appendices.',
  },
  {
    title: 'The PRA announces a delay to the implementation of Basel 3.1',
    publisher: 'Bank of England, January 2025',
    url: 'https://www.bankofengland.co.uk/news/2025/january/the-pra-announces-a-delay-to-the-implementation-of-basel-3-1',
    note: 'Moves the UK start date to 1 January 2027 and shortens the transition so full implementation stays at 1 January 2030.',
  },
  {
    title: 'PRA publishes second policy statement on Basel 3.1 (PS9/24)',
    publisher: 'Bank of England, September 2024',
    url: 'https://www.bankofengland.co.uk/news/2024/september/pra-publishes-second-policy-statement-on-basel-3-1',
    note: 'Near-final rules for credit risk, the output floor and reporting.',
  },
  {
    title: 'PRA publishes the first of two policy statements on Basel 3.1 (PS17/23)',
    publisher: 'Bank of England, December 2023',
    url: 'https://www.bankofengland.co.uk/news/2023/december/pra-publishes-first-of-two-policy-statements-for-basel-3-1-standards-implementation',
    note: 'Near-final rules for market risk, operational risk and other areas.',
  },
  {
    title: 'Implementation of the Basel 3.1 standards (CP16/22)',
    publisher: 'Bank of England, November 2022',
    url: 'https://www.bankofengland.co.uk/prudential-regulation/publication/2022/november/implementation-of-the-basel-3-1-standards',
    note: 'The PRA’s original consultation, with background on the output floor.',
  },
  {
    title: 'Financial Policy Committee Record, November 2026',
    publisher: 'Bank of England',
    url: 'https://www.bankofengland.co.uk/financial-policy-committee-record/2026/november-2026',
    note: 'Most recent UK countercyclical buffer decision found: the rate was held at 2%.',
  },
  {
    title: 'Basel III: Finalising post-crisis reforms',
    publisher: 'Basel Committee on Banking Supervision, December 2017',
    url: 'https://www.bis.org/bcbs/publ/d424.htm',
    note: 'The international standard that Basel 3.1 implements, including the 72.5% output floor.',
  },
];
