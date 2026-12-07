import type { ReactNode } from 'react';
import { useCalculator } from '../state/CalculatorContext';

/**
 * Explanation panel shown only in Learning mode. It opens with a 💡 instead of a text heading;
 * screen readers hear "Explanation" so the panel still has a meaningful label.
 */
export default function LearnPanel({ children, className = '' }: { children: ReactNode; className?: string }) {
  const { learningMode } = useCalculator();
  if (!learningMode) return null;
  return (
    <aside className={`flex gap-3 rounded-xl border border-brand-tint bg-brand-wash px-4 py-3 text-sm leading-relaxed text-ink-soft ${className}`}>
      <span role="img" aria-label="Explanation" className="shrink-0 text-base leading-snug">
        💡
      </span>
      <div className="space-y-2">{children}</div>
    </aside>
  );
}
