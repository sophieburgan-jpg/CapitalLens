import { useId } from 'react';

interface Props {
  label: string;
  value: string;
  onChange: (value: string) => void;
  unit: '£bn' | '%';
  error?: string;
  /** Non-blocking note about an unusual value. Hidden while there is an error. */
  warning?: string;
  hint?: string;
}

/** Text input for numbers, kept as a string so users can type freely. Shows the unit, any error or warning. */
export default function NumberField({ label, value, onChange, unit, error, warning, hint }: Props) {
  const id = useId();
  const hintId = `${id}-hint`;
  const msgId = `${id}-msg`;
  const message = error ?? warning;
  const describedBy = [hint ? hintId : null, message ? msgId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      <div
        className={`flex items-center rounded-xl border bg-white transition-colors focus-within:border-brand focus-within:ring-1 focus-within:ring-brand ${
          error ? 'border-status-below' : warning ? 'border-status-close' : 'border-slate-300'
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
          // The wrapper draws the focus ring (focus-within); turn off the global ring on the input itself,
          // which otherwise draws a second, offset outline inside the box.
          className="num w-full min-w-0 rounded-xl bg-transparent px-3 py-2.5 text-ink outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
        />
        <span className="pr-3 text-sm text-ink-muted" aria-hidden="true">
          {unit === '£bn' ? 'bn' : '%'}
        </span>
      </div>
      {hint && (
        <p id={hintId} className="mt-1 text-xs text-ink-muted">
          {hint}
        </p>
      )}
      {message && (
        <p id={msgId} className={`mt-1 flex gap-1.5 text-sm ${error ? 'text-status-below' : 'text-status-close'}`}>
          <span aria-hidden="true">{error ? '✕' : '!'}</span>
          <span>
            <span className="sr-only">{error ? 'Error: ' : 'Note: '}</span>
            {message}
          </span>
        </p>
      )}
    </div>
  );
}
