import { Link } from 'react-router-dom';
import { Card } from '../components/Card';
import { StatusIcon } from '../components/StatusBadge';
import { STATUS_LABELS } from '../domain/constants';
import { formatAmount, formatBn, formatChangePct, formatPct, formatPp, formatRequirement } from '../domain/format';
import type { Results, Status } from '../domain/types';
import { useCalculator } from '../state/CalculatorContext';

const BANNER: Record<Status, string> = {
  above: 'border-status-above bg-status-aboveBg text-status-above',
  close: 'border-status-close bg-status-closeBg text-status-close',
  below: 'border-status-below bg-status-belowBg text-status-below',
};

function summary(r: Results): string {
  const ratio = formatPct(r.cet1Ratio);
  const req = formatRequirement(r.requirement.total);
  if (r.status === 'below')
    return `The CET1 ratio of ${ratio} is below the ${req} requirement, so the bank would face restrictions on distributions such as dividends and bonuses.`;
  if (r.status === 'close')
    return `The CET1 ratio of ${ratio} meets the ${req} requirement, but with less than 2 percentage points to spare.`;
  return `The CET1 ratio of ${ratio} is ${formatPp(r.headroom)} above the ${req} requirement. This does not mean the bank is “safe”: real banks also hold management buffers and face stress tests.`;
}

function Kpi({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-card">
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd className="num mt-1 font-display text-2xl font-semibold sm:text-3xl">{value}</dd>
      {note && <dd className="mt-1 text-xs text-ink-muted">{note}</dd>}
    </div>
  );
}

export default function ResultsPage() {
  const { results: r } = useCalculator();

  if (!r) {
    return (
      <Card className="max-w-xl">
        <h1 className="text-2xl font-semibold">Some inputs need attention</h1>
        <p className="mt-2 text-ink-soft">Results appear once every field in the calculator has a valid value.</p>
        <Link to="/calculator" className="btn-primary mt-5">
          Go to the calculator
        </Link>
      </Card>
    );
  }

  const shortfall = r.surplusCet1 < 0;
  const reductionNeeded = r.rwaCapacity < 0;

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">Results</h1>
          <p className="mt-2 text-ink-soft">
            Output floor year {r.year}
            {r.scenario !== 0 && ` · RWA scenario ${formatChangePct(r.scenario)}`}
          </p>
        </div>
        <Link to="/calculator" className="btn-secondary">
          Edit inputs
        </Link>
      </header>

      <section aria-live="polite" className={`flex items-start gap-4 rounded-2xl border-l-4 p-5 shadow-card sm:p-6 ${BANNER[r.status]}`}>
        <StatusIcon status={r.status} className="mt-0.5 h-7 w-7 shrink-0" />
        <div>
          <h2 className="text-xl font-semibold !text-current">
            {STATUS_LABELS[r.status]}
          </h2>
          <p className="mt-1 text-ink">{summary(r)}</p>
        </div>
      </section>

      <section aria-labelledby="kpi-title">
        <h2 id="kpi-title" className="sr-only">
          Key figures
        </h2>
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Kpi label="CET1 ratio" value={formatPct(r.cet1Ratio)} note={`CET1 ÷ ${formatAmount(r.rwa)} RWA`} />
          <Kpi label="CET1 requirement" value={formatRequirement(r.requirement.total)} note="MDA threshold" />
          <Kpi label="Headroom" value={formatPp(r.headroom)} note="Percentage points" />
          <Kpi
            label={shortfall ? 'CET1 shortfall' : 'Surplus CET1'}
            value={formatBn(Math.abs(r.surplusCet1))}
            note={shortfall ? 'Extra CET1 needed to meet the requirement' : 'CET1 above the requirement'}
          />
          <Kpi
            label={reductionNeeded ? 'RWA reduction needed' : 'Extra RWA capacity'}
            value={formatBn(Math.abs(r.rwaCapacity), 1)}
            note={`${formatChangePct(r.rwaCapacityPct)} of total RWA, after the output floor`}
          />
        </dl>
      </section>

      <Card>
        <h2 className="text-xl font-semibold">Output floor</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-sm text-ink-muted">Modelled RWA</dt>
            <dd className="num text-xl font-semibold">{formatAmount(r.modelledRwa)}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink-muted">Output floor ({formatRequirement(r.floorPct)} of standardised)</dt>
            <dd className="num text-xl font-semibold">{formatAmount(r.floorAmount)}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink-muted">Floored RWA (before scenario)</dt>
            <dd className="num text-xl font-semibold">{formatAmount(r.flooredRwa)}</dd>
          </div>
        </dl>
        <p className="mt-4 rounded-xl bg-brand-wash px-4 py-3 text-ink-soft">
          {r.floorBinds
            ? `The output floor binds: it is higher than modelled RWA, so it adds ${formatAmount(r.floorUplift)} of RWA${
                r.scenario !== 0 ? ` (${formatAmount(r.floorUpliftAfterScenario)} after the scenario)` : ''
              }.`
            : r.floorAtThreshold
              ? 'The output floor exactly equals modelled RWA. It is reached but adds nothing.'
              : 'The output floor does not bind: modelled RWA is already higher, so the floor adds nothing.'}
        </p>
      </Card>
    </div>
  );
}
