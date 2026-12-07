import type { Results } from './types';

export type SegmentKey = 'pillar1' | 'pillar2aCet1' | 'conservationBuffer' | 'ccyb' | 'systemicBuffer' | 'headroom';

export interface Segment {
  key: SegmentKey;
  label: string;
  /** Share of RWA, as a decimal. */
  value: number;
  /** Part of this layer the CET1 ratio actually covers, as a decimal. Equals value unless below the requirement. */
  covered: number;
  /** £bn of CET1 this layer represents (value × RWA). */
  amount: number;
  /** Fill colour (validated categorical palette, fixed order). */
  color: string;
  /** Text colour for a label printed on the fill. */
  textColor: string;
}

/**
 * Fixed categorical order, from the validated reference palette (adjacent pairs pass CVD checks).
 * Requirement layers first, bottom to top of the capital stack, then headroom.
 */
const PALETTE: Record<SegmentKey, { label: string; color: string; textColor: string }> = {
  pillar1: { label: 'Pillar 1 minimum', color: '#257de0', textColor: '#ffffff' },
  pillar2aCet1: { label: 'Pillar 2A (CET1 part)', color: '#f47230', textColor: '#0F1B2D' },
  conservationBuffer: { label: 'Capital conservation buffer', color: '#00b894', textColor: '#0F1B2D' },
  ccyb: { label: 'Countercyclical buffer', color: '#f2a600', textColor: '#0F1B2D' },
  systemicBuffer: { label: 'Systemic buffer', color: '#ee7fac', textColor: '#0F1B2D' },
  headroom: { label: 'Headroom', color: '#008a17', textColor: '#ffffff' },
};

export const SEGMENT_STYLE = PALETTE;

/**
 * The CET1 ratio split into requirement layers and headroom. Zero layers are left out
 * (a part at zero draws nothing). Headroom appears only when it is positive; a shortfall
 * is drawn separately because a stacked bar cannot show a negative part.
 */
export function layerSegments(r: Results): Segment[] {
  const req = r.requirement;
  const parts: [SegmentKey, number][] = [
    ['pillar1', req.pillar1],
    ['pillar2aCet1', req.pillar2aCet1],
    ['conservationBuffer', req.conservationBuffer],
    ['ccyb', req.ccyb],
    ['systemicBuffer', req.systemicBuffer],
  ];
  if (r.headroom > 0) parts.push(['headroom', r.headroom]);
  let start = 0;
  return parts
    .filter(([, v]) => v > 0)
    .map(([key, value]) => {
      // Below the requirement, CET1 only reaches part of the stack: cut each layer at the ratio.
      const covered = Math.max(0, Math.min(value, r.cet1Ratio - start));
      start += value;
      return { key, value, covered, amount: value * r.rwa, ...PALETTE[key] };
    });
}
