import { useMemo, type ReactNode } from 'react';
import { Card } from '../components/Card';
import GlossarySearch from '../components/GlossarySearch';
import StepList from '../components/StepList';
import { LIMITATIONS } from '../content/limitations';
import { SOURCES, SOURCES_CHECKED } from '../content/sources';
import { calculate } from '../domain/calculate';
import { FLOOR_PHASE_IN_PERCENT, FLOOR_YEARS, REFERENCE_BANK } from '../domain/constants';
import { formatAmount } from '../domain/format';
import { buildSteps } from '../domain/steps';
import { validate } from '../domain/validate';

const SECTIONS = [
  { id: 'what-changes', title: 'What Basel 3.1 changes' },
  { id: 'output-floor', title: 'The output floor' },
  { id: 'capital-stack', title: 'The CET1 requirement' },
  { id: 'formulas', title: 'The formulas, worked through' },
  { id: 'glossary', title: 'Glossary' },
  { id: 'sources', title: 'Sources' },
  { id: 'limitations', title: 'Limitations' },
  { id: 'disclaimer', title: 'Disclaimer' },
] as const;

type SectionId = (typeof SECTIONS)[number]['id'];

/**
 * In-page links. The app uses hash routing (#/guide), so a normal #anchor link would
 * change the route; scroll to the section and move focus to its heading instead.
 */
function goTo(id: SectionId) {
  const heading = document.getElementById(`${id}-title`);
  heading?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  heading?.focus({ preventScroll: true });
}

function Section({ id, children }: { id: SectionId; children: ReactNode }) {
  const title = SECTIONS.find((s) => s.id === id)!.title;
  return (
    <Card>
      <section aria-labelledby={`${id}-title`} className="scroll-mt-6">
        <h2 id={`${id}-title`} tabIndex={-1} className="scroll-mt-6 text-2xl font-semibold outline-none">
          {title}
        </h2>
        <div className="mt-3 space-y-3 leading-relaxed text-ink-soft">{children}</div>
      </section>
    </Card>
  );
}

/** The reference bank, calculated with the same code as the calculator. */
function useReference() {
  return useMemo(() => {
    const v = validate(REFERENCE_BANK);
    if (!v.ok) throw new Error('Reference bank inputs are invalid');
    const r = calculate(v.inputs);
    const r2027 = calculate({ ...v.inputs, year: 2027 });
    return { inputs: v.inputs, r, r2027, steps: buildSteps(v.inputs, r) };
  }, []);
}

export default function GuidePage() {
  const ref = useReference();

  return (
    <div>
      <header className="mb-8 max-w-3xl">
        <h1 className="text-3xl font-semibold sm:text-4xl">Basel 3.1 guide</h1>
        <p className="mt-2 text-ink-soft">
          The ideas behind the calculator: what Basel 3.1 changes, how the output floor and the CET1 requirement work,
          the formulas, a glossary, sources and the model&rsquo;s limitations.
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav aria-label="On this page" className="lg:sticky lg:top-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">On this page</p>
          <ol className="flex flex-wrap gap-2 text-sm lg:flex-col lg:gap-0.5">
            {SECTIONS.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => goTo(s.id)}
                  className="w-full rounded-lg bg-white px-3 py-1.5 text-left text-ink-soft shadow-card hover:text-brand-dark lg:bg-transparent lg:shadow-none lg:hover:bg-white"
                >
                  <span className="num mr-1.5 text-ink-muted">{i + 1}.</span>
                  {s.title}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div className="min-w-0 space-y-6">
          <Section id="what-changes">
            <p>
              Basel 3.1 is the UK&rsquo;s implementation of the final Basel III reforms, agreed internationally by the
              Basel Committee in 2017. Earlier Basel III reforms after the 2008 crisis mainly raised the{' '}
              <em>amount and quality</em> of capital. These final reforms focus on the other half of the ratio:{' '}
              <em>how risk-weighted assets are calculated</em>.
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong className="text-ink">More risk-sensitive standardised approaches</strong> for credit risk, and a
                new standardised approach for operational risk, which can no longer be modelled.
              </li>
              <li>
                <strong className="text-ink">Limits on internal models:</strong> no internal models for equity
                exposures, less advanced modelling for lending to banks and large corporates, and minimum values
                (&ldquo;input floors&rdquo;) for model parameters.
              </li>
              <li>
                <strong className="text-ink">New market risk rules</strong>, the Fundamental Review of the Trading Book
                (FRTB).
              </li>
              <li>
                <strong className="text-ink">The output floor</strong>, which limits how far models can reduce RWA in
                total.
              </li>
            </ul>
            <p>
              The PRA applies the rules from <strong className="text-ink">1 January 2027</strong>, with transitional
              arrangements ending on <strong className="text-ink">1 January 2030</strong>.
            </p>
          </Section>

          <Section id="output-floor">
            <p>
              Banks with model approval often calculate much lower risk weights than the standardised approaches give,
              and two banks can model very different risk weights for similar assets. The output floor puts a limit on
              this. Total RWA must be at least a set percentage of the RWA the bank would have using only the
              standardised approaches:
            </p>
            <p className="num rounded-xl bg-canvas px-4 py-3 font-mono text-sm text-ink">
              Floored RWA = max(modelled RWA, floor % × standardised RWA)
            </p>
            <p>The UK phases the floor in over four years:</p>
            <table className="num w-full max-w-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 text-sm text-ink-muted">
                  <th scope="col" className="py-2 font-medium">Year</th>
                  <th scope="col" className="py-2 font-medium">Floor</th>
                  <th scope="col" className="py-2 font-medium">Modelled RWA can be up to…</th>
                </tr>
              </thead>
              <tbody>
                {FLOOR_YEARS.map((y) => (
                  <tr key={y} className="border-b border-slate-100">
                    <td className="py-2">{y === 2030 ? '2030 onwards' : y}</td>
                    <td className="py-2 font-semibold text-ink">{FLOOR_PHASE_IN_PERCENT[y]}%</td>
                    <td className="py-2">{100 - FLOOR_PHASE_IN_PERCENT[y]}% below standardised</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              <strong className="text-ink">Example.</strong> The example bank has modelled RWA of{' '}
              {formatAmount(ref.r.modelledRwa)} and standardised RWA of {formatAmount(ref.inputs.standardisedRwa)}. In
              2027 the floor is {formatAmount(ref.r2027.floorAmount)}, below modelled RWA, so it does not bind. By 2030
              it is {formatAmount(ref.r.floorAmount)}, so it binds and adds {formatAmount(ref.r.floorUplift)} of RWA,
              with no change in the bank&rsquo;s assets.
            </p>
            <p>
              The floor hits hardest at banks whose models give much lower risk weights than the standardised
              approaches. Low-risk portfolios such as UK residential mortgages are a common example.
            </p>
          </Section>

          <Section id="capital-stack">
            <p>The CET1 requirement is built from layers, each a percentage of floored RWA:</p>
            <div className="overflow-x-auto">
              <table className="num w-full min-w-[480px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-ink-muted">
                    <th scope="col" className="py-2 font-medium">Layer</th>
                    <th scope="col" className="py-2 font-medium">Type</th>
                    <th scope="col" className="py-2 font-medium">CET1 rate</th>
                    <th scope="col" className="py-2 font-medium">Set by</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-100">
                    <td className="py-2 text-ink">Pillar 1</td>
                    <td className="py-2">Minimum</td>
                    <td className="py-2">4.5%</td>
                    <td className="py-2">Rules, every bank</td>
                  </tr>
                  <tr className="border-b border-slate-100">
                    <td className="py-2 text-ink">Pillar 2A</td>
                    <td className="py-2">Minimum</td>
                    <td className="py-2">56.25% of the bank&rsquo;s rate</td>
                    <td className="py-2">PRA, for each bank</td>
                  </tr>
                  <tr className="border-b border-slate-100">
                    <td className="py-2 text-ink">Capital conservation buffer</td>
                    <td className="py-2">Buffer</td>
                    <td className="py-2">2.5%</td>
                    <td className="py-2">Rules, every bank</td>
                  </tr>
                  <tr className="border-b border-slate-100">
                    <td className="py-2 text-ink">Countercyclical buffer</td>
                    <td className="py-2">Buffer</td>
                    <td className="py-2">0% to 2.5% (UK)</td>
                    <td className="py-2">Bank of England FPC</td>
                  </tr>
                  <tr className="border-b border-slate-100">
                    <td className="py-2 text-ink">Systemic buffer</td>
                    <td className="py-2">Buffer</td>
                    <td className="py-2">Bank-specific</td>
                    <td className="py-2">PRA, for systemic banks</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              Pillar 1 and Pillar 2A are the <strong className="text-ink">minimum</strong>; falling below it is a serious
              breach that leads to direct supervisory action. The <strong className="text-ink">buffers</strong> are
              meant to be used up in a stress. A bank inside its buffers has not breached its minimum, but automatic
              limits on dividends, bonuses and AT1 coupons apply. The top of the stack is the{' '}
              <strong className="text-ink">MDA threshold</strong>, which CapitalLens calls the CET1 requirement.
            </p>
            <p>
              Above the stack, banks also face a confidential PRA buffer and usually keep their own management buffer.
              Neither is public, so neither is included in the calculator.
            </p>
          </Section>

          <Section id="formulas">
            <p>
              The eight steps the calculator runs, worked through for the example bank (CET1 £10bn; modelled RWA £55bn
              credit, £5bn market and £10bn operational; standardised RWA £100bn; Pillar 2A 2%; CCyB 2%; no systemic
              buffer; 2030; no scenario). Everything is calculated unrounded and only rounded for display.
            </p>
            <StepList steps={ref.steps} />
          </Section>

          <Section id="glossary">
            <GlossarySearch />
          </Section>

          <Section id="sources">
            <p>Checked on {SOURCES_CHECKED}. Rules and buffer rates change, so check the latest versions.</p>
            <ul className="space-y-3">
              {SOURCES.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-brand-dark underline decoration-brand-tint underline-offset-2 hover:decoration-brand"
                  >
                    {s.title}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                  <span className="text-sm text-ink-muted"> · {s.publisher}</span>
                  <p className="text-sm">{s.note}</p>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="limitations">
            <ul className="space-y-3">
              {LIMITATIONS.map((l) => (
                <li key={l.title}>
                  <p className="font-semibold text-ink">{l.title}</p>
                  <p className="text-sm">{l.detail}</p>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="disclaimer">
            <p>
              CapitalLens is an educational tool only. It uses a simplified model of the PRA&rsquo;s Basel 3.1 rules and
              example data. Its results are not financial, investment, regulatory or professional advice, and must not be
              used to make decisions about any real bank or investment.
            </p>
          </Section>
        </div>
      </div>
    </div>
  );
}
