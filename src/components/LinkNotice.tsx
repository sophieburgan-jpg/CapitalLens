import { useCalculator } from '../state/CalculatorContext';

/** One-off note after opening a shared link: either its inputs were loaded, or they could not be used. */
export default function LinkNotice() {
  const { linkStatus, dismissLinkStatus } = useCalculator();
  if (linkStatus === 'none') return null;
  const loaded = linkStatus === 'loaded';

  return (
    <div
      role="status"
      className={`mb-6 flex items-start justify-between gap-4 rounded-xl border px-4 py-3 text-sm ${
        loaded ? 'border-brand-tint bg-brand-wash text-ink' : 'border-status-close/40 bg-status-closeBg text-ink'
      }`}
    >
      <p>
        {loaded
          ? 'These results use the inputs from the link you opened. Any changes you make are saved in this browser only.'
          : 'The link you opened had missing or invalid inputs, so it was ignored. Showing your saved inputs instead.'}
      </p>
      <button type="button" onClick={dismissLinkStatus} className="shrink-0 font-semibold text-brand-dark hover:underline">
        Dismiss
      </button>
    </div>
  );
}
