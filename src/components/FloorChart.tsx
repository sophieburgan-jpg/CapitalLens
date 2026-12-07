import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatAmount } from '../domain/format';
import type { Results } from '../domain/types';

const USED = '#0F766E';
const NOT_USED = '#99D5CF';

/**
 * Two bars, one hue: modelled RWA against the output floor. The higher one is the RWA
 * the bank must use, so it is drawn in full teal; the other in a light tint.
 */
export default function FloorChart({ r }: { r: Results }) {
  const floorUsed = r.floorBinds;
  const data = [
    { name: 'Modelled RWA', value: r.modelledRwaAfter, used: !floorUsed },
    { name: 'Output floor', value: r.floorAmount, used: floorUsed },
  ];
  const label = `Bar chart: modelled RWA ${formatAmount(r.modelledRwaAfter)}, output floor ${formatAmount(r.floorAmount)}. ${
    floorUsed ? 'The output floor is higher, so it is used.' : 'Modelled RWA is used.'
  }`;

  return (
    <div role="img" aria-label={label} className="h-[120px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 118, bottom: 4, left: 0 }} barCategoryGap={10}>
          <XAxis type="number" hide domain={[0, 'dataMax']} />
          <YAxis type="category" dataKey="name" width={112} axisLine={false} tickLine={false} tick={{ fill: '#334155', fontSize: 13 }} />
          <Tooltip
            cursor={false}
            isAnimationActive={false}
            formatter={(v: number) => [formatAmount(v), 'RWA']}
            contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 13 }}
          />
          <Bar dataKey="value" barSize={24} radius={[0, 4, 4, 0]} isAnimationActive={false}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.used ? USED : NOT_USED} />
            ))}
            <LabelList
              dataKey="value"
              content={(p) => {
                const { x = 0, y = 0, width = 0, height = 0, index = 0 } = p as { x?: number; y?: number; width?: number; height?: number; index?: number };
                const d = data[index]!;
                return (
                  <text x={Number(x) + Number(width) + 8} y={Number(y) + Number(height) / 2} dominantBaseline="central" fontSize={13} fill="#0F1B2D">
                    <tspan fontWeight={600}>{formatAmount(d.value)}</tspan>
                    {d.used && <tspan fill="#115E59"> · used</tspan>}
                  </text>
                );
              }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
