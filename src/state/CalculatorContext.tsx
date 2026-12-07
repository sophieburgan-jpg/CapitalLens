import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { calculate } from '../domain/calculate';
import { BLANK_INPUTS, REFERENCE_BANK } from '../domain/constants';
import type { FieldErrors, FloorYear, RawInputs, RawNumericField, Results } from '../domain/types';
import { validate } from '../domain/validate';

interface CalculatorState {
  /** Raw form strings, shared by the Calculator and Results pages. */
  raw: RawInputs;
  setField: (field: RawNumericField, value: string) => void;
  setYear: (year: FloorYear) => void;
  loadExample: () => void;
  reset: () => void;
  /** Field errors, empty when the inputs are valid. */
  errors: FieldErrors;
  /** Derived from the inputs on every change; never stored. Null while inputs are invalid. */
  results: Results | null;
}

const CalculatorContext = createContext<CalculatorState | null>(null);

export function CalculatorProvider({ children, initial = REFERENCE_BANK }: { children: ReactNode; initial?: RawInputs }) {
  const [raw, setRaw] = useState<RawInputs>(initial);

  const setField = useCallback((field: RawNumericField, value: string) => {
    setRaw((prev) => ({ ...prev, [field]: value }));
  }, []);
  const setYear = useCallback((year: FloorYear) => setRaw((prev) => ({ ...prev, year })), []);
  const loadExample = useCallback(() => setRaw(REFERENCE_BANK), []);
  const reset = useCallback(() => setRaw(BLANK_INPUTS), []);

  const { errors, results } = useMemo(() => {
    const v = validate(raw);
    if (!v.ok) return { errors: v.errors, results: null };
    return { errors: {}, results: calculate(v.inputs) };
  }, [raw]);

  const value = useMemo(
    () => ({ raw, setField, setYear, loadExample, reset, errors, results }),
    [raw, setField, setYear, loadExample, reset, errors, results],
  );

  return <CalculatorContext.Provider value={value}>{children}</CalculatorContext.Provider>;
}

export function useCalculator(): CalculatorState {
  const ctx = useContext(CalculatorContext);
  if (!ctx) throw new Error('useCalculator must be used inside <CalculatorProvider>');
  return ctx;
}
