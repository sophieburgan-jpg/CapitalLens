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
}

const CalculatorContext = createContext<CalculatorState | null>(null);

/** Saved inputs first, then the example bank (decision D6). */
const initialInputs = (): RawInputs => parseStoredInputs(readStorage(STORAGE_KEYS.inputs)) ?? REFERENCE_BANK;

export function CalculatorProvider({ children, initial }: { children: ReactNode; initial?: RawInputs }) {
  const [raw, setRaw] = useState<RawInputs>(() => initial ?? initialInputs());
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
    }),
    [raw, setField, setYear, setScenarioMode, loadExample, reset, derived, learningMode, setLearningMode],
  );

  return <CalculatorContext.Provider value={value}>{children}</CalculatorContext.Provider>;
}

export function useCalculator(): CalculatorState {
  const ctx = useContext(CalculatorContext);
  if (!ctx) throw new Error('useCalculator must be used inside <CalculatorProvider>');
  return ctx;
}
