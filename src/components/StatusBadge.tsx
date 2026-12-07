import { STATUS_LABELS } from '../domain/constants';
import type { Status } from '../domain/types';

const STYLES: Record<Status, string> = {
  above: 'bg-status-aboveBg text-status-above ring-status-above/30',
  close: 'bg-status-closeBg text-status-close ring-status-close/30',
  below: 'bg-status-belowBg text-status-below ring-status-below/30',
};

/** Status icon – shape differs per status, so colour is never the only signal. */
export function StatusIcon({ status, className = 'h-4 w-4' }: { status: Status; className?: string }) {
  const common = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, className, 'aria-hidden': true };
  if (status === 'above')
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 3 3 5-6" />
      </svg>
    );
  if (status === 'close')
    return (
      <svg {...common}>
        <path d="M12 3 2 20h20L12 3Z" />
        <path d="M12 10v4M12 17h.01" />
      </svg>
    );
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="9" />
      <path d="m9 9 6 6M15 9l-6 6" />
    </svg>
  );
}

export default function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ring-1 ${STYLES[status]}`}>
      <StatusIcon status={status} />
      {STATUS_LABELS[status]}
    </span>
  );
}
