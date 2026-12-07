/**
 * Display formatting. All inputs are UNROUNDED decimals or £bn amounts;
 * rounding happens only here (en-GB, half away from zero).
 */

const MINUS = '−';

const nf = (minDp: number, maxDp: number) =>
  new Intl.NumberFormat('en-GB', { minimumFractionDigits: minDp, maximumFractionDigits: maxDp });

/** Formats |x| and adds a true minus sign only if the rounded value is not zero (avoids "−0.00"). */
function signed(x: number, minDp: number, maxDp: number, wrap: (abs: string) => string, plus = false): string {
  const abs = nf(minDp, maxDp).format(Math.abs(x));
  const isZero = Number(abs.replace(/,/g, '')) === 0;
  const sign = isZero ? '' : x < 0 ? MINUS : plus ? '+' : '';
  return sign + wrap(abs);
}

/** 0.137931 → "13.79%". */
export const formatPct = (dec: number, dp = 2): string => signed(dec * 100, dp, dp, (a) => `${a}%`);

/** Requirement, up to 3 dp with trailing zeros trimmed: 0.10125 → "10.125%", 0.1 → "10%" (decision D5). */
export const formatRequirement = (dec: number): string => signed(dec * 100, 0, 3, (a) => `${a}%`);

/** Headroom in percentage points: 0.036679 → "3.67pp", −0.0027 → "−0.27pp". */
export const formatPp = (dec: number): string => signed(dec * 100, 2, 2, (a) => `${a}pp`);

/** £bn amount: 2.6594 → "£2.66bn", −0.277 → "−£0.28bn". */
export const formatBn = (x: number, dp = 2): string => signed(x, dp, dp, (a) => `£${a}bn`);

/** £bn amount with up to 2 dp, trailing zeros trimmed: 72.5 → "£72.5bn", 70 → "£70bn". */
export const formatAmount = (x: number): string => signed(x, 0, 2, (a) => `£${a}bn`);

/**
 * Signed percentage for a change. With dp given: fixed decimals (0.362, 0 → "+36%").
 * Without: up to 1 dp, trimmed (0.2 → "+20%", 0.125 → "+12.5%").
 */
export const formatChangePct = (dec: number, dp?: number): string =>
  signed(dec * 100, dp ?? 0, dp ?? 1, (a) => `${a}%`, true);
