import type { ReactNode } from 'react';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl bg-white p-5 shadow-card sm:p-6 ${className}`}>{children}</section>;
}

/** A numbered calculation step card ("guided explainer" style). */
export function StepCard({ step, title, children }: { step: number; title: string; children: ReactNode }) {
  const id = `step-${step}-title`;
  return (
    <section aria-labelledby={id} className="rounded-2xl bg-white p-5 shadow-card sm:p-6">
      <div className="mb-4 flex items-center gap-3">
        <span className="num flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white" aria-hidden="true">
          {step}
        </span>
        <h2 id={id} className="text-lg font-semibold">
          <span className="sr-only">Step {step}: </span>
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}
