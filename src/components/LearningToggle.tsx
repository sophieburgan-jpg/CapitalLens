import { useCalculator } from '../state/CalculatorContext';

/** Header switch that shows or hides the 💡 explanation panels across the app. */
export default function LearningToggle() {
  const { learningMode, setLearningMode } = useCalculator();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={learningMode}
      onClick={() => setLearningMode(!learningMode)}
      className="inline-flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm font-medium text-ink-soft hover:text-ink"
    >
      <span
        aria-hidden="true"
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
          learningMode ? 'bg-brand' : 'bg-slate-300'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
            learningMode ? 'translate-x-[22px]' : 'translate-x-0.5'
          }`}
        />
      </span>
      Learning mode
    </button>
  );
}
