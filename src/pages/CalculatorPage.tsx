import { Link } from 'react-router-dom';
import { StepCard } from '../components/Card';
import NumberField from '../components/NumberField';
import StatusBadge from '../components/StatusBadge';
import { FLOOR_PHASE_IN_PERCENT, FLOOR_YEARS } from '../domain/constants';
import { formatAmount, formatPct, formatRequirement } from '../domain/format';
import { parseNumber } from '../domain/validate';
import { useCalculator } from '../state/CalculatorContext';

export default function CalculatorPage() {
  const { raw, setField, setYear, loadExample, reset, errors, results } = useCalculator();

  // Live subtotal, shown even while other fields are still invalid.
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
          Work through the five steps. All amounts are in £bn and all rates are percentages of RWA.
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
                hint="Common Equity Tier 1: the highest-quality capital."
              />
            </div>
          </StepCard>

          <StepCard step={2} title="Modelled RWA">
            <div className="grid gap-4 sm:grid-cols-3">
              <NumberField label="Credit risk RWA" unit="£bn" value={raw.creditRwa} onChange={(v) => setField('creditRwa', v)} error={errors.creditRwa} />
              <NumberField label="Market risk RWA" unit="£bn" value={raw.marketRwa} onChange={(v) => setField('marketRwa', v)} error={errors.marketRwa} />
              <NumberField label="Operational risk RWA" unit="£bn" value={raw.opRwa} onChange={(v) => setField('opRwa', v)} error={errors.opRwa} />
            </div>
            <p className="num mt-4 rounded-xl bg-brand-wash px-4 py-3 text-sm text-ink-soft">
              Modelled RWA = credit + market + operational ={' '}
              <strong className="text-ink">{modelledSubtotal !== null ? formatAmount(modelledSubtotal) : '—'}</strong>
            </p>
            {errors.modelledRwa && <p className="mt-2 text-sm text-status-below">{errors.modelledRwa}</p>}
          </StepCard>

          <StepCard step={3} title="Output floor">
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField
                label="Standardised RWA (all risk types)"
                unit="£bn"
                value={raw.standardisedRwa}
                onChange={(v) => setField('standardisedRwa', v)}
                error={errors.standardisedRwa}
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
            <p className="num mt-4 rounded-xl bg-brand-wash px-4 py-3 text-sm text-ink-soft">
              Output floor = {floorPercent}% × {standardised !== null ? formatAmount(standardised) : '—'} ={' '}
              <strong className="text-ink">{standardised !== null ? formatAmount((floorPercent * standardised) / 100) : '—'}</strong>
            </p>
          </StepCard>

          <StepCard step={4} title="CET1 requirement">
            <div className="mb-4 flex flex-wrap gap-2 text-sm">
              <span className="rounded-full bg-slate-100 px-3 py-1 text-ink-soft">Pillar 1 minimum 4.5% · fixed</span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-ink-soft">Capital conservation buffer 2.5% · fixed</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <NumberField label="Pillar 2A" unit="%" value={raw.pillar2a} onChange={(v) => setField('pillar2a', v)} error={errors.pillar2a} hint="56.25% of this must be CET1." />
              <NumberField label="UK countercyclical buffer" unit="%" value={raw.ccyb} onChange={(v) => setField('ccyb', v)} error={errors.ccyb} hint="Up to 2.5%." />
              <NumberField label="Systemic buffer" unit="%" value={raw.systemicBuffer} onChange={(v) => setField('systemicBuffer', v)} error={errors.systemicBuffer} hint="Up to 5%." />
            </div>
          </StepCard>

          <StepCard step={5} title="RWA scenario (optional)">
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField
                label="Change in all RWA"
                unit="%"
                value={raw.scenario}
                onChange={(v) => setField('scenario', v)}
                error={errors.scenario}
                hint="From −50% to +100%. Applies to modelled and standardised RWA."
              />
            </div>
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
                    <dd className="num font-display text-4xl font-semibold">{formatPct(results.cet1Ratio)}</dd>
                  </div>
                  <div className="flex justify-between text-sm">
                    <dt className="text-ink-muted">CET1 requirement</dt>
                    <dd className="num font-semibold">{formatRequirement(results.requirement.total)}</dd>
                  </div>
                  <div className="flex justify-between text-sm">
                    <dt className="text-ink-muted">Output floor</dt>
                    <dd className="font-semibold">
                      {results.floorBinds ? `Binds (+${formatAmount(results.floorUpliftAfterScenario)})` : 'Does not bind'}
                    </dd>
                  </div>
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
