import type { CalcStep } from '../domain/steps';
import LearnPanel from './LearnPanel';

/** The numbered calculation steps: formula → numbers substituted → result. */
export default function StepList({ steps }: { steps: CalcStep[] }) {
  return (
    <ol className="space-y-3">
      {steps.map((s) => (
        <li key={s.n} className="rounded-2xl bg-white p-5 shadow-card">
          <div className="flex items-start gap-4">
            <span
              className="num flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white"
              aria-hidden="true"
            >
              {s.n}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-semibold">
                <span className="sr-only">Step {s.n}: </span>
                {s.title}
              </h3>
              <p className="mt-1 text-sm text-ink-muted">{s.formula}</p>
              <div className="num mt-3 space-y-1 break-words rounded-xl bg-canvas px-4 py-3 font-mono text-sm text-ink-soft">
                {s.working.map((w) => (
                  <p key={w}>{w}</p>
                ))}
              </div>
              <p className="mt-3 text-sm">
                <span className="text-ink-muted">Result: </span>
                <strong className="font-semibold text-ink">{s.result}</strong>
              </p>
              <LearnPanel className="mt-3">
                <p>{s.learn}</p>
              </LearnPanel>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
