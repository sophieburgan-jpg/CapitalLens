import { useId } from 'react';

interface Props {
  label: string;
  value: string;
  onChange: (value: string) => void;
  unit: '£bn' | '%';
  error?: string;
  hint?: string;
}

/** Text input for numbers, kept as a string so users can type freely. Shows the unit and any error. */
export default function NumberField({ label, value, onChange, unit, error, hint }: Props) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      <div
        className={`flex items-center rounded-xl border bg-white transition-colors focus-within:ring-2 focus-within:ring-brand ${
          error ? 'border-status-below' : 'border-slate-300'
        }`}
      >
        {unit === '£bn' && (
          <span className="pl-3 text-ink-muted" aria-hidden="true">
            £
          </span>
        )}
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="num w-full min-w-0 rounded-xl bg-transparent px-3 py-2.5 text-ink outline-none"
        />
        <span className="pr-3 text-sm text-ink-muted" aria-hidden="true">
          {unit === '£bn' ? 'bn' : '%'}
        </span>
      </div>
      {hint && !error && (
        <p id={hintId} className="mt-1 text-xs text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1 text-sm text-status-below">
          {error}
        </p>
      )}
    </div>
  );
}
