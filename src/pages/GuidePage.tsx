import { Card } from '../components/Card';
import { FLOOR_PHASE_IN_PERCENT, FLOOR_YEARS } from '../domain/constants';

export default function GuidePage() {
  return (
    <div className="max-w-3xl space-y-6">
      <header>
        <h1 className="text-3xl font-semibold sm:text-4xl">Basel 3.1 guide</h1>
        <p className="mt-2 text-ink-soft">
          The full guide, with a searchable glossary, the formulas, sources and limitations, is coming soon.
        </p>
      </header>

      <Card>
        <h2 className="text-xl font-semibold">The UK output floor phase-in</h2>
        <p className="mt-2 text-ink-soft">
          Under Basel 3.1, a bank&rsquo;s RWA cannot fall below a set percentage of the RWA it would have under the
          standardised approaches. In the UK this percentage rises each year:
        </p>
        <table className="num mt-4 w-full max-w-sm text-left">
          <thead>
            <tr className="border-b border-slate-200 text-sm text-ink-muted">
              <th scope="col" className="py-2 font-medium">Year</th>
              <th scope="col" className="py-2 font-medium">Output floor</th>
            </tr>
          </thead>
          <tbody>
            {FLOOR_YEARS.map((y) => (
              <tr key={y} className="border-b border-slate-100">
                <td className="py-2">{y}</td>
                <td className="py-2 font-semibold">{FLOOR_PHASE_IN_PERCENT[y]}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold">Disclaimer</h2>
        <p className="mt-2 text-ink-soft">
          CapitalLens is an educational tool only. It uses a simplified model of the PRA&rsquo;s Basel 3.1 rules and
          example data. Its results are not financial, investment, regulatory or professional advice.
        </p>
      </Card>
    </div>
  );
}
