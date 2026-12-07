import { useId, useMemo, useState, type ReactNode } from 'react';
import { GLOSSARY, searchGlossary } from '../content/glossary';

/** Wraps plain-text matches of the query in <mark>. */
function highlight(text: string, query: string): ReactNode {
  const q = query.trim();
  if (q.length < 2) return text;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return parts.map((p, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="rounded bg-brand-tint px-0.5 text-ink">
        {p}
      </mark>
    ) : (
      p
    ),
  );
}

/** Searchable glossary: filters as you type, highlights matches and announces the count. */
export default function GlossarySearch() {
  const [query, setQuery] = useState('');
  const inputId = useId();
  const results = useMemo(() => searchGlossary(query), [query]);
  const filtered = query.trim() !== '';

  return (
    <div>
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-ink">
        Search the glossary
      </label>
      <div className="flex max-w-md items-center gap-2 rounded-xl border border-slate-300 bg-white focus-within:border-brand focus-within:ring-1 focus-within:ring-brand">
        <svg viewBox="0 0 24 24" className="ml-3 h-4 w-4 shrink-0 text-ink-muted" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          id={inputId}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="For example CET1, output floor or MDA"
          autoComplete="off"
          className="w-full min-w-0 rounded-xl bg-transparent py-2.5 pr-3 text-ink outline-none placeholder:text-ink-muted focus-visible:ring-0 focus-visible:ring-offset-0"
        />
      </div>
      <p className="mt-2 text-sm text-ink-muted" aria-live="polite">
        {filtered
          ? results.length === 1
            ? '1 term found'
            : `${results.length} terms found`
          : `${GLOSSARY.length} terms`}
      </p>

      {results.length === 0 ? (
        <div className="mt-4 rounded-xl bg-canvas px-4 py-5 text-ink-soft">
          <p>No terms match &ldquo;{query.trim()}&rdquo;.</p>
          <button type="button" onClick={() => setQuery('')} className="btn-secondary mt-3">
            Clear search
          </button>
        </div>
      ) : (
        <dl className="mt-4 divide-y divide-slate-100">
          {results.map((e) => (
            <div key={e.term} className="py-3">
              <dt className="font-semibold text-ink">{highlight(e.term, query)}</dt>
              <dd className="mt-1 text-ink-soft">{highlight(e.definition, query)}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
