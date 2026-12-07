import { Link } from 'react-router-dom';
import { Card } from '../components/Card';
import CopyLinkButton from '../components/CopyLinkButton';
import FloorChart from '../components/FloorChart';
import LayerChart from '../components/LayerChart';
import LearnPanel from '../components/LearnPanel';
import { StatusIcon } from '../components/StatusBadge';
import StepList from '../components/StepList';
import { STATUS_LABELS } from '../domain/constants';
import { formatAmount, formatBn, formatChangePct, formatPct, formatPp, formatRequirement } from '../domain/format';
import { interpret } from '../domain/interpret';
import { buildSteps } from '../domain/steps';
import type { Status } from '../domain/types';
import { useCalculator } from '../state/CalculatorContext';

const BANNER: Record<Status, string> = {
  above: 'border-status-above bg-status-aboveBg text-status-above',
  close: 'border-status-close bg-status-closeBg text-status-close',
  below: 'border-status-below bg-status-belowBg text-status-below',
};

const STATUS_MEANING: Record<Status, string> = {
  above: 'The CET1 ratio is at least 2 percentage points above the requirement in this model.',
  close: 'The CET1 ratio meets the requirement, but with less than 2 percentage points to spare.',
  below: 'The CET1 ratio is below the requirement, so automatic limits on distributions would apply.',
};

function Kpi({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-card">
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd className="mt-1 font-display text-2xl font-semibold sm:text-3xl">{value}</dd>
      {note && <dd className="mt-1 text-xs text-ink-muted">{note}</dd>}
    </div>
  );
}

export default function ResultsPage() {
  const { results: r, inputs: i } = useCalculator();

  if (!r || !i) {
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
  const paragraphs = interpret(r);
  const steps = buildSteps(i, r);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">Results</h1>
          <p className="mt-2 text-ink-soft">
            Output floor year {r.year}
            {r.scenario !== 0 &&
              ` · RWA scenario ${formatChangePct(r.scenario)} (${r.scenarioMode === 'all' ? 'all RWA' : 'modelled RWA only'})`}
          </p>
        </div>
        <div className="flex flex-wrap items-start gap-2">
          <CopyLinkButton />
          <Link to="/calculator" className="btn-secondary">
            Edit inputs
          </Link>
        </div>
      </header>

      <section aria-live="polite" className={`flex items-start gap-4 rounded-2xl border-l-4 p-5 shadow-card sm:p-6 ${BANNER[r.status]}`}>
        <StatusIcon status={r.status} className="mt-0.5 h-7 w-7 shrink-0" />
        <div>
          <h2 className="text-xl font-semibold !text-current">{STATUS_LABELS[r.status]}</h2>
          <p className="mt-1 text-ink">{STATUS_MEANING[r.status]}</p>
          <p className="mt-1 text-sm text-ink-soft">
            “Above requirement” is not the same as “safe”: real banks also hold management buffers and face stress tests.
          </p>
        </div>
      </section>

      <section aria-labelledby="kpi-title" className="space-y-3">
        <h2 id="kpi-title" className="sr-only">
          Key figures
        </h2>
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Kpi label="CET1 ratio" value={formatPct(r.cet1Ratio)} note={`CET1 ÷ ${formatAmount(r.rwa)} RWA`} />
          <Kpi label="CET1 requirement" value={formatRequirement(r.requirement.total)} note="MDA threshold" />
          <Kpi label={r.headroom < 0 ? 'Shortfall' : 'Headroom'} value={formatPp(Math.abs(r.headroom))} note="Percentage points of RWA" />
          <Kpi
            label={shortfall ? 'CET1 shortfall' : 'Surplus CET1'}
            value={formatBn(Math.abs(r.surplusCet1))}
            note={shortfall ? 'Extra CET1 needed to meet the requirement' : 'CET1 above the requirement'}
          />
          <Kpi
            label={reductionNeeded ? 'RWA reduction needed' : 'Extra RWA capacity'}
            value={formatBn(Math.abs(r.rwaCapacity), 1)}
            note={`${formatChangePct(Math.abs(r.rwaCapacityPct), 0).replace('+', '')} of total RWA, after the output floor`}
          />
        </dl>
        {r.scenarioMode === 'modelled' && (
          <p className="rounded-xl bg-white px-4 py-3 text-sm text-ink-soft shadow-card">
            {r.modelledRwaCapacity === null
              ? 'Extra modelled RWA capacity: none. The output floor alone needs more CET1 than the bank has, so no change in modelled RWA can restore headroom.'
              : r.modelledRwaCapacity >= 0
                ? `Extra modelled RWA capacity: ${formatBn(r.modelledRwaCapacity, 1)}. This is how far modelled RWA alone could rise, with standardised RWA unchanged, before CET1 reaches the requirement${r.floorBinds ? ', including the room below the binding floor' : ''}.`
                : `Modelled RWA would need to fall by ${formatBn(-r.modelledRwaCapacity, 1)}, with standardised RWA unchanged, to meet the requirement.`}
          </p>
        )}
        <LearnPanel>
          <p>
            The three headroom figures describe the same gap. <strong className="text-ink">Headroom (pp)</strong>{' '}
            compares the two ratios. <strong className="text-ink">Surplus CET1</strong> is the loss the bank could absorb,
            with RWA unchanged, before reaching its requirement. <strong className="text-ink">Extra RWA capacity</strong>{' '}
            is how far total RWA could rise, with CET1 unchanged: CET1 &divide; requirement &minus; RWA.
          </p>
          <p>
            Extra RWA is not the same as extra lending. £1bn of new loans at a 50% risk weight adds only £0.5bn of RWA.
            And while the output floor binds, a rise in modelled RWA may be partly absorbed by the floor.
          </p>
        </LearnPanel>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card>
          <h2 className="text-xl font-semibold">How the CET1 ratio splits</h2>
          <p className="mb-4 mt-1 text-sm text-ink-soft">Each layer of the requirement, then the headroom left above it, as a % of RWA.</p>
          <LayerChart r={r} />
          <LearnPanel className="mt-4">
            <p>
              The whole bar is the CET1 ratio, split by what that capital is needed for. The first two layers, Pillar 1
              and the CET1 part of Pillar 2A, are the minimum. The buffers come next, up to the dashed requirement line.
              Anything beyond the line is headroom.
            </p>
            <p>
              The order matters. A bank whose ratio falls into its buffers faces limits on distributions but still meets
              its minimum. Falling below the minimum is far more serious and leads to direct supervisory action.
            </p>
          </LearnPanel>
        </Card>

        <Card>
          <h2 className="text-xl font-semibold">Output floor</h2>
          <p className="mb-3 mt-1 text-sm text-ink-soft">
            {formatRequirement(r.floorPct)} of {formatAmount(r.standardisedRwaAfter)} standardised RWA, against modelled RWA.
          </p>
          <FloorChart r={r} />
          <p className="mt-3 rounded-xl bg-canvas px-4 py-3 text-sm text-ink-soft">
            {r.floorBinds
              ? `The floor binds and adds ${formatAmount(r.floorUplift)} of RWA.`
              : r.floorAtThreshold
                ? 'The floor exactly equals modelled RWA: it is reached but adds nothing.'
                : 'The floor does not bind, so it adds nothing.'}
          </p>
          <LearnPanel className="mt-4">
            <p>
              The bank&rsquo;s RWA is whichever bar is longer. When the output floor bar is longer, the floor binds, and
              the difference is extra RWA caused by the floor alone. It lowers the CET1 ratio even though the
              bank&rsquo;s assets and their risk have not changed.
            </p>
          </LearnPanel>
        </Card>
      </div>

      <Card>
        <h2 className="text-xl font-semibold">What this means</h2>
        <div className="mt-3 max-w-3xl space-y-3 text-ink-soft">
          {paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </Card>

      <section aria-labelledby="steps-title">
        <h2 id="steps-title" className="mb-1 text-2xl font-semibold">
          The calculation, step by step
        </h2>
        <p className="mb-4 text-sm text-ink-soft">
          Every figure is calculated unrounded; the numbers below are rounded for display only.
        </p>
        <StepList steps={steps} />
      </section>

      <Card className="bg-white">
        <h2 className="text-lg font-semibold">Keep in mind</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-soft">
          <li>This is a simplified educational model of the PRA&rsquo;s Basel 3.1 rules, not advice.</li>
          <li>Buffer rates and Pillar 2A are bank-specific and change over time.</li>
          <li>The PRA buffer, management buffers, stress tests and the leverage ratio are not included.</li>
          <li>The scenario keeps CET1 fixed; in reality profits and losses would change it too.</li>
        </ul>
      </Card>
    </div>
  );
}
