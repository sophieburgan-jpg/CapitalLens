import { useId } from 'react';
import { LIMITS, SCENARIO_STEP_PCT } from '../domain/constants';
import type { ScenarioMode } from '../domain/types';
import { parseNumber } from '../domain/validate';
import { useCalculator } from '../state/CalculatorContext';
import NumberField from './NumberField';

const MODES: { value: ScenarioMode; label: string; hint: string }[] = [
  { value: 'all', label: 'All RWA', hint: 'Modelled and standardised RWA move together, e.g. the bank grows.' },
  { value: 'modelled', label: 'Modelled RWA only', hint: 'Only modelled RWA moves, e.g. a model change. The floor stays put.' },
];

/** Scenario slider (−50% to +100%) kept in step with a number box, plus what the scenario applies to. */
export default function ScenarioControl() {
  const { raw, setField, setScenarioMode, errors } = useCalculator();
  const sliderId = useId();
  const parsed = parseNumber(raw.scenario);
  const sliderValue =
    parsed === null ? 0 : Math.min(LIMITS.scenarioMaxPct, Math.max(LIMITS.scenarioMinPct, parsed));
  const shown = parsed === null ? '—' : `${parsed > 0 ? '+' : parsed < 0 ? '−' : ''}${Math.abs(parsed)}%`;

  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-ink">The scenario changes</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {MODES.map((m) => (
            <label
              key={m.value}
              className={`cursor-pointer rounded-xl border px-4 py-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand ${
                raw.scenarioMode === m.value ? 'border-brand bg-brand-wash' : 'border-slate-300 bg-white hover:border-brand'
              }`}
            >
              <input
                type="radio"
                name="scenario-mode"
                value={m.value}
                checked={raw.scenarioMode === m.value}
                onChange={() => setScenarioMode(m.value)}
                className="sr-only"
              />
              <span className={`block font-semibold ${raw.scenarioMode === m.value ? 'text-brand-dark' : 'text-ink'}`}>{m.label}</span>
              <span className="mt-0.5 block text-xs text-ink-muted">{m.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <div className="mb-2 flex items-baseline justify-between">
          <label htmlFor={sliderId} className="text-sm font-medium text-ink">
            Change in RWA
          </label>
          <span className="num font-display text-lg font-semibold text-ink" aria-hidden="true">
            {shown}
          </span>
        </div>
        <input
          id={sliderId}
          type="range"
          min={LIMITS.scenarioMinPct}
          max={LIMITS.scenarioMaxPct}
          step={SCENARIO_STEP_PCT}
          value={sliderValue}
          aria-valuetext={shown}
          onChange={(e) => setField('scenario', e.target.value)}
          className="w-full accent-brand"
        />
        <div className="num mt-1 flex justify-between text-xs text-ink-muted" aria-hidden="true">
          <span>−50%</span>
          <span>0%</span>
          <span>+100%</span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <NumberField
          label="Exact change"
          unit="%"
          value={raw.scenario}
          onChange={(v) => setField('scenario', v)}
          error={errors.scenario}
          hint="Type any value from −50 to 100."
        />
      </div>
    </div>
  );
}
