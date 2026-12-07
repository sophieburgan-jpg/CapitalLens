import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { calculate } from '../domain/calculate';
import { BLANK_INPUTS, REFERENCE_BANK } from '../domain/constants';
import type {
  FieldErrors,
  FieldWarnings,
  FloorYear,
  Inputs,
  RawInputs,
  RawNumericField,
  Results,
  ScenarioMode,
} from '../domain/types';
import { decodeShareParams, hashQuery } from '../domain/urlState';
import { validate } from '../domain/validate';
import { parseStoredInputs, readStorage, STORAGE_KEYS, writeStorage } from './storage';

interface CalculatorState {
  /** Raw form strings, shared by the Calculator and Results pages. */
  raw: RawInputs;
  setField: (field: RawNumericField, value: string) => void;
  setYear: (year: FloorYear) => void;
  setScenarioMode: (mode: ScenarioMode) => void;
  loadExample: () => void;
  reset: () => void;
  /** Field errors, empty when the inputs are valid. */
  errors: FieldErrors;
  /** Non-blocking notes about unusual inputs. */
  warnings: FieldWarnings;
  /** Validated inputs, or null while any field is invalid. */
  inputs: Inputs | null;
  /** Derived from the inputs on every change; never stored. Null while inputs are invalid. */
  results: Results | null;
  /** Shows the 💡 explanation panels. */
  learningMode: boolean;
  setLearningMode: (on: boolean) => void;
  /** Whether the app was opened from a shared link, and whether its inputs could be used. */
  linkStatus: LinkStatus;
  dismissLinkStatus: () => void;
}

const CalculatorContext = createContext<CalculatorState | null>(null);

/** What happened to inputs in the address the app was opened with. */
export type LinkStatus = 'none' | 'loaded' | 'invalid';

/**
 * Inputs on first load: a shared link first, then inputs saved in this browser, then the example bank.
 * The link's query is then removed from the address bar, so a later reload uses the saved inputs
 * (which include any edits) rather than reapplying the link.
 */
function initialState(): { raw: RawInputs; link: LinkStatus } {
  const saved = () => parseStoredInputs(readStorage(STORAGE_KEYS.inputs)) ?? REFERENCE_BANK;
  if (typeof window === 'undefined') return { raw: REFERENCE_BANK, link: 'none' };
  // Pure: may run twice in development (React StrictMode). The address is tidied in an effect.
  const decoded = decodeShareParams(hashQuery(window.location.hash));
  if (decoded.status === 'ok') return { raw: decoded.raw, link: 'loaded' };
  return { raw: saved(), link: decoded.status };
}

export function CalculatorProvider({ children, initial }: { children: ReactNode; initial?: RawInputs }) {
  const [start] = useState(() => (initial ? { raw: initial, link: 'none' as LinkStatus } : initialState()));
  const [raw, setRaw] = useState<RawInputs>(start.raw);
  const [linkStatus, setLinkStatus] = useState<LinkStatus>(start.link);
  const dismissLinkStatus = useCallback(() => setLinkStatus('none'), []);

  // Remove a shared link's inputs from the address bar once read, so a reload uses the saved inputs.
  useEffect(() => {
    if (start.link === 'none') return;
    const cleanHash = window.location.hash.split('?')[0] ?? '';
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}${cleanHash}`);
  }, [start.link]);
  const [learningMode, setLearningModeState] = useState(() => readStorage(STORAGE_KEYS.learningMode) === 'on');

  // Persist inputs in this browser only (decision D4).
  useEffect(() => {
    writeStorage(STORAGE_KEYS.inputs, JSON.stringify(raw));
  }, [raw]);

  const setLearningMode = useCallback((on: boolean) => {
    setLearningModeState(on);
    writeStorage(STORAGE_KEYS.learningMode, on ? 'on' : 'off');
  }, []);

  const setField = useCallback((field: RawNumericField, value: string) => {
    setRaw((prev) => ({ ...prev, [field]: value }));
  }, []);
  const setYear = useCallback((year: FloorYear) => setRaw((prev) => ({ ...prev, year })), []);
  const setScenarioMode = useCallback((scenarioMode: ScenarioMode) => setRaw((prev) => ({ ...prev, scenarioMode })), []);
  const loadExample = useCallback(() => setRaw(REFERENCE_BANK), []);
  const reset = useCallback(() => setRaw(BLANK_INPUTS), []);

  const derived = useMemo(() => {
    const v = validate(raw);
    if (!v.ok) return { errors: v.errors, warnings: v.warnings, inputs: null, results: null };
    return { errors: {}, warnings: v.warnings, inputs: v.inputs, results: calculate(v.inputs) };
  }, [raw]);

  const value = useMemo(
    () => ({
      raw,
      setField,
      setYear,
      setScenarioMode,
      loadExample,
      reset,
      ...derived,
      learningMode,
      setLearningMode,
      linkStatus,
      dismissLinkStatus,
    }),
    [raw, setField, setYear, setScenarioMode, loadExample, reset, derived, learningMode, setLearningMode, linkStatus, dismissLinkStatus],
  );

  return <CalculatorContext.Provider value={value}>{children}</CalculatorContext.Provider>;
}

export function useCalculator(): CalculatorState {
  const ctx = useContext(CalculatorContext);
  if (!ctx) throw new Error('useCalculator must be used inside <CalculatorProvider>');
  return ctx;
}
