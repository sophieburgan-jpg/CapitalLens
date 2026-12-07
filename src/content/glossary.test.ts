import { describe, expect, it } from 'vitest';
import { GLOSSARY, searchGlossary } from './glossary';

const terms = (q: string) => searchGlossary(q).map((e) => e.term);

describe('searchGlossary', () => {
  it('returns every entry for an empty query', () => {
    expect(searchGlossary('')).toHaveLength(GLOSSARY.length);
    expect(searchGlossary('   ')).toHaveLength(GLOSSARY.length);
  });

  it('ignores case, spacing and punctuation in terms', () => {
    for (const q of ['CET1', 'cet1', 'cet 1', 'Cet-1']) {
      expect(terms(q)).toContain('Common Equity Tier 1 (CET1)');
    }
  });

  it('matches aliases and abbreviations', () => {
    expect(terms('P2A')).toContain('Pillar 2A');
    expect(terms('ccyb')[0]).toBe('Countercyclical capital buffer (CCyB)');
    expect(terms('Pillar 2B')).toContain('PRA buffer');
  });

  it('ranks term matches above definition matches', () => {
    const results = terms('output floor');
    expect(results[0]).toBe('Output floor');
    expect(results).toContain('Floored RWA'); // mentions the output floor in its definition
  });

  it('ignores accents in the query', () => {
    expect(terms('régulator')).toContain('Prudential Regulation Authority (PRA)');
  });

  it('returns nothing for an unknown word', () => {
    expect(searchGlossary('zebra')).toEqual([]);
  });

  it('keeps the glossary in alphabetical order', () => {
    const sorted = [...GLOSSARY].map((e) => e.term).sort((a, b) => a.localeCompare(b, 'en-GB'));
    expect(GLOSSARY.map((e) => e.term)).toEqual(sorted);
  });
});
