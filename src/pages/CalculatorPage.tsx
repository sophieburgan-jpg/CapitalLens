import { Link } from 'react-router-dom';
import { StepCard } from '../components/Card';
import LearnPanel from '../components/LearnPanel';
import NumberField from '../components/NumberField';
import ScenarioControl from '../components/ScenarioControl';
import StatusBadge from '../components/StatusBadge';
import { FLOOR_PHASE_IN_PERCENT, FLOOR_YEARS } from '../domain/constants';
import { formatAmount, formatChangePct, formatPct, formatRequirement } from '../domain/format';
import { parseNumber } from '../domain/validate';
import { useCalculator } from '../state/CalculatorContext';

export default function CalculatorPage() {
  const { raw, setField, setYear, loadExample, reset, errors, warnings, results } = useCalculator();

  // Live subtotals, shown even while other fields are still invalid.
  const parts = [raw.creditRwa, raw.marketRwa, raw.opRwa].map(parseNumber);
  const modelledSubtotal = parts.every((p) => p !== null) ? parts.reduce((a, b) => a! + b!, 0)! : null;
  const standardised = parseNumber(raw.standardisedRwa);
  const floorPercent = FLOOR_PHASE_IN_PERCENT[raw.year];
  const errorCount = Object.keys(errors).length;

  return (
    <div>
      <header className="mb-8 max-w-3xl">
        <h1 className="text-3xl font-semibold sm:text-4xl">Calculator</h1>
        <p className="mt-2 text-ink-soft">
          Work through the five steps. All amounts are in £bn and all rates are percentages of RWA. Your inputs are saved
          in this browser only.
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <form className="space-y-6" onSubmit={(e) => e.preventDefault()} noValidate>
          <StepCard step={1} title="Capital">
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField
                label="CET1 capital"
                unit="£bn"
                value={raw.cet1}
                onChange={(v) => setField('cet1', v)}
                error={errors.cet1}
                warning={warnings.cet1}
                hint="Common Equity Tier 1: the highest-quality capital."
              />
            </div>
            <LearnPanel className="mt-4">
              <p>
                CET1 is a bank&rsquo;s highest-quality capital: mainly ordinary shares and retained earnings, after
                regulatory deductions such as goodwill and other intangible assets. It absorbs losses while the bank is
                still a going concern, which is why the key requirements are set as a CET1 ratio.
              </p>
              <p>
                Other capital (AT1 and Tier 2) counts towards the Tier 1 and total capital requirements, which this
                calculator does not cover.
              </p>
            </LearnPanel>
          </StepCard>

          <StepCard step={2} title="Modelled RWA">
            <div className="grid gap-4 sm:grid-cols-3">
              <NumberField label="Credit risk RWA" unit="£bn" value={raw.creditRwa} onChange={(v) => setField('creditRwa', v)} error={errors.creditRwa} />
              <NumberField label="Market risk RWA" unit="£bn" value={raw.marketRwa} onChange={(v) => setField('marketRwa', v)} error={errors.marketRwa} />
              <NumberField label="Operational risk RWA" unit="£bn" value={raw.opRwa} onChange={(v) => setField('opRwa', v)} error={errors.opRwa} />
            </div>
            <p className="num mt-4 rounded-xl bg-canvas px-4 py-3 text-sm text-ink-soft">
              Modelled RWA = credit + market + operational ={' '}
              <strong className="text-ink">{modelledSubtotal !== null ? formatAmount(modelledSubtotal) : '—'}</strong>
            </p>
            {errors.modelledRwa && (
              <p className="mt-2 text-sm text-status-below">
                <span className="sr-only">Error: </span>
                {errors.modelledRwa}
              </p>
            )}
            <LearnPanel className="mt-4">
              <p>
                Capital requirements are set against risk-weighted assets, not total assets. Each exposure is multiplied
                by a risk weight that reflects how likely it is to cause a loss. For example, a loan to the UK government
                can carry a 0% risk weight, while an unrated corporate loan typically carries 100%.
              </p>
              <p>
                &ldquo;Modelled&rdquo; RWA is the RWA the bank actually reports. It uses the bank&rsquo;s own internal
                models where the PRA has approved them (the IRB approach for credit risk, internal models for market
                risk), and the standardised rules everywhere else. Models usually give lower risk weights than the
                standardised rules.
              </p>
              <p>
                Credit risk is normally by far the largest of the three parts of total RWA. Under Basel 3.1, operational
                risk can no longer be modelled: it always uses the standardised approach.
              </p>
            </LearnPanel>
          </StepCard>

          <StepCard step={3} title="Output floor">
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField
                label="Standardised RWA (all risk types)"
                unit="£bn"
                value={raw.standardisedRwa}
                onChange={(v) => setField('standardisedRwa', v)}
                error={errors.standardisedRwa}
                warning={warnings.standardisedRwa}
                hint="RWA calculated with the standardised approaches only."
              />
            </div>
            <fieldset className="mt-5">
              <legend className="mb-2 text-sm font-medium text-ink">Output floor year</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {FLOOR_YEARS.map((y) => (
                  <label
                    key={y}
                    className={`cursor-pointer rounded-xl border px-3 py-2.5 text-center transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand ${
                      raw.year === y ? 'border-brand bg-brand-wash text-brand-dark' : 'border-slate-300 bg-white hover:border-brand'
                    }`}
                  >
                    <input type="radio" name="floor-year" value={y} checked={raw.year === y} onChange={() => setYear(y)} className="sr-only" />
                    <span className="num block font-display text-base font-semibold">{y}</span>
                    <span className="num block text-xs text-ink-muted">{FLOOR_PHASE_IN_PERCENT[y]}% floor</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <p className="num mt-4 rounded-xl bg-canvas px-4 py-3 text-sm text-ink-soft">
              Output floor = {floorPercent}% × {standardised !== null ? formatAmount(standardised) : '—'} ={' '}
              <strong className="text-ink">{standardised !== null ? formatAmount((floorPercent * standardised) / 100) : '—'}</strong>
              <span className="text-ink-muted"> (before any scenario)</span>
            </p>
            <LearnPanel className="mt-4">
              <p>
                Internal models can give very different risk weights for similar assets at different banks. The output
                floor limits how far they can go: a bank&rsquo;s total RWA cannot be lower than a set percentage of the
                RWA it would have if it used only the standardised approaches.
              </p>
              <p>
                So banks must calculate standardised RWA for every risk type, even where they use models. The UK phases
                the floor in from 60% in 2027 to the full 72.5% in 2030. Banks that rely heavily on models for low-risk
                lending, such as residential mortgages, are the most likely to find that the floor binds.
              </p>
            </LearnPanel>
          </StepCard>

          <StepCard step={4} title="CET1 requirement">
            <div className="mb-4 flex flex-wrap gap-2 text-sm">
              <span className="rounded-full bg-slate-100 px-3 py-1 text-ink-soft">Pillar 1 minimum 4.5% · fixed</span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-ink-soft">Capital conservation buffer 2.5% · fixed</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <NumberField label="Pillar 2A" unit="%" value={raw.pillar2a} onChange={(v) => setField('pillar2a', v)} error={errors.pillar2a} hint="56.25% of this must be CET1." />
              <NumberField label="UK countercyclical buffer" unit="%" value={raw.ccyb} onChange={(v) => setField('ccyb', v)} error={errors.ccyb} warning={warnings.ccyb} hint="Up to 2.5%." />
              <NumberField label="Systemic buffer" unit="%" value={raw.systemicBuffer} onChange={(v) => setField('systemicBuffer', v)} error={errors.systemicBuffer} hint="Up to 5%." />
            </div>
            <LearnPanel className="mt-4">
              <p>
                The CET1 requirement is built in layers, each a percentage of RWA. Together, Pillar 1 (4.5% for every
                bank) and Pillar 2A form the <strong className="text-ink">minimum</strong>. Pillar 2A is set by the PRA
                for each bank to cover risks that Pillar 1 underestimates or misses, such as interest rate risk in the
                banking book or pension risk. At least 56.25% of Pillar 2A must be met with CET1.
              </p>
              <p>
                The <strong className="text-ink">buffers</strong> sit on top: the capital conservation buffer (2.5%), the
                countercyclical buffer (set by the Bank of England&rsquo;s Financial Policy Committee, raised as credit
                risks build up and cut in a downturn) and any systemic buffer for large or systemically important banks.
              </p>
              <p>
                Unlike the minimum, the buffers are designed to be used up in bad times. In a recession, for example,
                loan losses reduce CET1. Regulators would rather a bank let its ratio fall into its buffers than protect
                the ratio by sharply cutting lending to households and businesses. Falling into the buffers is therefore
                not a breach.
              </p>
              <p>
                It does have consequences, though. While its CET1 ratio is below the top of the buffers (the MDA
                threshold), the bank faces automatic limits on dividends, bonuses and AT1 coupons, known as the MDA
                restrictions. This makes it rebuild capital from retained profits, and the further into the buffers it
                falls, the more of its profits it must keep.
              </p>
            </LearnPanel>
          </StepCard>

          <StepCard step={5} title="RWA scenario (optional)">
            <ScenarioControl />
            <LearnPanel className="mt-4">
              <p>
                Use <strong className="text-ink">All RWA</strong> for growth or shrinkage of the balance sheet, which
                moves modelled and standardised RWA together. Use{' '}
                <strong className="text-ink">Modelled RWA only</strong> for a change to the bank&rsquo;s models, such as
                a recalibration or a new model approval, which leaves standardised RWA, and so the floor, unchanged.
              </p>
              <p>
                Try &minus;20% on &ldquo;Modelled RWA only&rdquo; with the example bank. The CET1 ratio does not improve,
                because the floor already binds: lower modelled RWA is replaced by the floor. Limiting the benefit of
                lower modelled risk weights is exactly what the floor is designed to do.
              </p>
            </LearnPanel>
          </StepCard>
        </form>

        <aside aria-label="Live summary" className="lg:sticky lg:top-6">
          <div className="rounded-2xl bg-white p-6 shadow-card">
            <h2 className="text-lg font-semibold">Live summary</h2>
            <div aria-live="polite">
              {results ? (
                <dl className="mt-4 space-y-3">
                  <div>
                    <dt className="text-sm text-ink-muted">CET1 ratio</dt>
                    <dd className="font-display text-4xl font-semibold">{formatPct(results.cet1Ratio)}</dd>
                  </div>
                  <div className="flex justify-between gap-3 text-sm">
                    <dt className="text-ink-muted">CET1 requirement</dt>
                    <dd className="num font-semibold">{formatRequirement(results.requirement.total)}</dd>
                  </div>
                  <div className="flex justify-between gap-3 text-sm">
                    <dt className="text-ink-muted">Output floor</dt>
                    <dd className="text-right font-semibold">
                      {results.floorBinds ? `Binds (+${formatAmount(results.floorUplift)})` : 'Does not bind'}
                    </dd>
                  </div>
                  {results.scenario !== 0 && (
                    <div className="flex justify-between gap-3 text-sm">
                      <dt className="text-ink-muted">Scenario</dt>
                      <dd className="text-right font-semibold">
                        {formatChangePct(results.scenario)} {results.scenarioMode === 'all' ? 'all RWA' : 'modelled only'}
                      </dd>
                    </div>
                  )}
                  <div className="pt-1">
                    <dt className="sr-only">Status</dt>
                    <dd>
                      <StatusBadge status={results.status} />
                    </dd>
                  </div>
                </dl>
              ) : (
                <p className="mt-4 text-sm text-ink-soft">
                  {errorCount === 1 ? 'One field needs attention' : `${errorCount} fields need attention`} before
                  results can be shown.
                </p>
              )}
            </div>
            <div className="mt-6 flex flex-col gap-2">
              <Link to="/results" className="btn-primary">
                See full results
              </Link>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={loadExample} className="btn-secondary">
                  Load example
                </button>
                <button type="button" onClick={reset} className="btn-secondary">
                  Reset
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
