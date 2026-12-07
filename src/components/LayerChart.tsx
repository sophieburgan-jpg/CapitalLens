import { Bar, BarChart, LabelList, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { layerSegments, type Segment } from '../domain/chartData';
import { formatBn, formatPct, formatPp, formatRequirement } from '../domain/format';
import type { Results } from '../domain/types';

const INK = '#0F1B2D';
const MUTED = '#64748B';
const SHORTFALL = '#B91C1C';

/** Requirement layers as a rate (1.125%); headroom in percentage points, like everywhere else. */
const formatSegment = (s: Segment) => (s.key === 'headroom' ? formatPp(s.value) : formatRequirement(s.value));

/** Axis maximum and tick step that leave room past the larger of ratio and requirement. */
function axisScale(maxPct: number) {
  const step = maxPct > 24 ? 5 : 2;
  const max = Math.ceil((maxPct * 1.05) / step) * step;
  const ticks: number[] = [];
  for (let t = 0; t <= max + 1e-9; t += step) ticks.push(t);
  return { max, ticks };
}

function SegmentTooltip({
  active,
  payload,
  segments,
  r,
}: {
  active?: boolean;
  payload?: { dataKey?: unknown }[];
  segments: Segment[];
  r: Results;
}) {
  if (!active || !payload?.length) return null;
  const key = payload[0]?.dataKey;
  if (key === 'shortfall') {
    return (
      <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-card">
        <p className="font-semibold text-status-below">Shortfall</p>
        <p className="num text-ink-soft">
          {formatPp(-r.headroom)} · {formatBn(-r.surplusCet1)} CET1 needed
        </p>
      </div>
    );
  }
  const seg = segments.find((s) => s.key === key);
  if (!seg) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-card">
      <p className="font-semibold text-ink">{seg.label}</p>
      <p className="num text-ink-soft">
        {formatSegment(seg)} of RWA · {formatBn(seg.amount)} CET1
      </p>
      {seg.covered < seg.value && (
        <p className="num text-status-below">Only {formatRequirement(seg.covered)} covered by CET1</p>
      )}
    </div>
  );
}

/**
 * Tall segmented bar: the CET1 ratio split into requirement layers and headroom.
 * When the bank is below its requirement, the shortfall between the ratio and the
 * requirement is hatched, because a stacked bar cannot show a negative part.
 */
export default function LayerChart({ r }: { r: Results }) {
  const segments = layerSegments(r);
  const ratioPct = r.cet1Ratio * 100;
  const reqPct = r.requirement.total * 100;
  const below = r.headroom < 0;
  const { max, ticks } = axisScale(Math.max(ratioPct, reqPct));
  // The bar ends at the CET1 ratio. Below the requirement, the uncovered part is a hatched shortfall block.
  const drawn = segments.filter((s) => s.covered > 0);
  const row: Record<string, number | string> = Object.fromEntries([['name', 'CET1'], ...drawn.map((s) => [s.key, s.covered * 100])]);
  if (below) row.shortfall = reqPct - ratioPct;

  const summary =
    `Chart of the CET1 ratio (${formatPct(r.cet1Ratio)}) against the CET1 requirement (${formatRequirement(r.requirement.total)}), ` +
    `split into ${segments.map((s) => `${s.label} ${formatSegment(s)}`).join(', ')}` +
    (below ? `, with a shortfall of ${formatPp(-r.headroom)}.` : '.');

  return (
    <figure>
      <div role="img" aria-label={summary} className="h-[112px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={[row]} layout="vertical" margin={{ top: 22, right: 12, bottom: 0, left: 12 }}>
            <defs>
              <pattern id="shortfall-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="6" height="6" fill="#FEF2F2" />
                <line x1="0" y1="0" x2="0" y2="6" stroke={SHORTFALL} strokeWidth="2" />
              </pattern>
            </defs>
            <XAxis
              type="number"
              domain={[0, max]}
              ticks={ticks}
              tickFormatter={(v: number) => `${v}%`}
              axisLine={false}
              tickLine={false}
              tick={{ fill: MUTED, fontSize: 12 }}
            />
            <YAxis type="category" dataKey="name" hide />
            <Tooltip shared={false} cursor={false} isAnimationActive={false} content={<SegmentTooltip segments={segments} r={r} />} />
            {drawn.map((s) => (
              <Bar key={s.key} dataKey={s.key} stackId="cet1" fill={s.color} barSize={28} radius={4} stroke="#ffffff" strokeWidth={2} isAnimationActive={false}>
                <LabelList
                  dataKey={s.key}
                  content={(p) => {
                    const { x = 0, y = 0, width = 0, height = 0 } = p as { x?: number; y?: number; width?: number; height?: number };
                    // Print only on blocks wide enough, and only when the whole layer is covered.
                    if (Number(width) < 46 || s.covered < s.value) return null;
                    return (
                      <text x={Number(x) + 8} y={Number(y) + Number(height) / 2} dominantBaseline="central" fill={s.textColor} fontSize={12} fontWeight={600}>
                        {formatSegment(s)}
                      </text>
                    );
                  }}
                />
              </Bar>
            ))}
            {below && (
              <Bar dataKey="shortfall" stackId="cet1" fill="url(#shortfall-hatch)" barSize={28} radius={4} stroke={SHORTFALL} strokeWidth={1} isAnimationActive={false} />
            )}
            <ReferenceLine
              x={reqPct}
              stroke={INK}
              strokeWidth={2}
              strokeDasharray="4 3"
              label={{ value: 'Requirement', position: 'top', fill: INK, fontSize: 12, fontWeight: 600 }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <figcaption className="mt-3 space-y-3">
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-ink-soft">
          {segments.map((s) => (
            <li key={s.key} className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-sm" style={{ background: s.color }} aria-hidden="true" />
              {s.label}
            </li>
          ))}
          {below && (
            <li className="flex items-center gap-1.5">
              <span
                className="h-3 w-3 rounded-sm border border-status-below"
                style={{ background: `repeating-linear-gradient(45deg, ${SHORTFALL} 0 2px, #FEF2F2 2px 5px)` }}
                aria-hidden="true"
              />
              Shortfall
            </li>
          )}
        </ul>
        <p className="num text-sm text-ink-soft">
          CET1 ratio <strong className="text-ink">{formatPct(r.cet1Ratio)}</strong> · Requirement{' '}
          <strong className="text-ink">{formatRequirement(r.requirement.total)}</strong> ·{' '}
          {below ? 'Shortfall' : 'Headroom'} <strong className="text-ink">{formatPp(Math.abs(r.headroom))}</strong>
        </p>
        <details className="text-sm">
          <summary className="cursor-pointer font-medium text-brand-dark hover:underline">Show as table</summary>
          <table className="num mt-2 w-full max-w-md text-left">
            <thead>
              <tr className="border-b border-slate-200 text-ink-muted">
                <th scope="col" className="py-1.5 font-medium">Layer</th>
                <th scope="col" className="py-1.5 text-right font-medium">% of RWA</th>
                <th scope="col" className="py-1.5 text-right font-medium">£bn CET1</th>
              </tr>
            </thead>
            <tbody>
              {segments.map((s) => (
                <tr key={s.key} className="border-b border-slate-100">
                  <th scope="row" className="py-1.5 font-normal">{s.label}</th>
                  <td className="py-1.5 text-right">{formatSegment(s)}</td>
                  <td className="py-1.5 text-right">{formatBn(s.amount)}</td>
                </tr>
              ))}
              {below && (
                <tr className="border-b border-slate-100 text-status-below">
                  <th scope="row" className="py-1.5 font-normal">Shortfall</th>
                  <td className="py-1.5 text-right">{formatPp(-r.headroom)}</td>
                  <td className="py-1.5 text-right">{formatBn(-r.surplusCet1)}</td>
                </tr>
              )}
              <tr className="font-semibold">
                <th scope="row" className="py-1.5">CET1 ratio</th>
                <td className="py-1.5 text-right">{formatPct(r.cet1Ratio)}</td>
                <td className="py-1.5 text-right">{formatBn(r.cet1Ratio * r.rwa)}</td>
              </tr>
            </tbody>
          </table>
        </details>
      </figcaption>
    </figure>
  );
}
