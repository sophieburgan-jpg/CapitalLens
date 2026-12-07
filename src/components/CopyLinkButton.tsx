import { useEffect, useId, useState } from 'react';
import { buildShareUrl } from '../domain/urlState';
import { useCalculator } from '../state/CalculatorContext';

/**
 * Copies a link that reopens the Results page with the current inputs. If the clipboard is
 * unavailable (blocked, or an insecure page), it shows the link in a box to copy by hand.
 */
export default function CopyLinkButton() {
  const { raw } = useCalculator();
  const [state, setState] = useState<'idle' | 'copied' | 'manual'>('idle');
  const boxId = useId();
  const url = buildShareUrl(raw, window.location);

  useEffect(() => {
    if (state !== 'copied') return;
    const t = window.setTimeout(() => setState('idle'), 2500);
    return () => window.clearTimeout(t);
  }, [state]);

  // Inputs changed: any link shown by hand is now out of date.
  useEffect(() => {
    setState((s) => (s === 'manual' ? 'idle' : s));
  }, [raw]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setState('copied');
    } catch {
      setState('manual');
    }
  };

  return (
    <div className="flex flex-col items-end gap-2">
      <button type="button" onClick={copy} className="btn-secondary">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1" />
          <path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" />
        </svg>
        {state === 'copied' ? 'Link copied' : 'Copy link'}
      </button>
      <span className="sr-only" aria-live="polite">
        {state === 'copied' ? 'Link copied to the clipboard.' : ''}
      </span>
      {state === 'manual' && (
        <div className="w-full max-w-sm">
          <label htmlFor={boxId} className="mb-1 block text-xs text-ink-muted">
            Copying was blocked. Select and copy this link:
          </label>
          <input
            id={boxId}
            readOnly
            value={url}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-ink"
          />
        </div>
      )}
    </div>
  );
}
