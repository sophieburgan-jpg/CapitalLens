import { Link, useNavigate } from 'react-router-dom';
import { useCalculator } from '../state/CalculatorContext';

const FEATURES = [
  {
    title: 'CET1 ratio and requirement',
    body: 'Compare a bank’s CET1 capital with its risk-weighted assets, and see each layer of its CET1 requirement.',
  },
  {
    title: 'Output floor with phase-in',
    body: 'See whether the UK Basel 3.1 output floor binds from 2027 to 2030, and how much RWA it adds.',
  },
  {
    title: 'Headroom and scenarios',
    body: 'Measure headroom in percentage points, £bn of CET1 and extra RWA capacity, then stress RWA from −50% to +100%.',
  },
];

const STEPS = ['Enter capital, RWA and buffer rates', 'Choose the output floor year', 'Read the results and what they mean'];

export default function HomePage() {
  const { loadExample } = useCalculator();
  const navigate = useNavigate();

  const tryExample = () => {
    loadExample();
    navigate('/results');
  };

  return (
    <div className="space-y-12">
      <section className="max-w-3xl">
        <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-brand">Basel 3.1 · UK · Educational</p>
        <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">
          See how risk-weighted assets shape a bank&rsquo;s capital position
        </h1>
        <p className="mt-4 text-lg text-ink-soft">
          CapitalLens shows students and junior analysts how changes in RWA, including the UK Basel 3.1 output floor,
          affect a bank&rsquo;s CET1 ratio, its CET1 requirement and its remaining headroom, and explains every result
          in plain English.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={tryExample} className="btn-primary">
            Try the example bank
          </button>
          <Link to="/calculator" className="btn-secondary">
            Open calculator
          </Link>
          <Link to="/guide" className="btn-secondary">
            Read the guide
          </Link>
        </div>
      </section>

      <section aria-labelledby="features-title">
        <h2 id="features-title" className="sr-only">
          What you can explore
        </h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {FEATURES.map((f, i) => (
            <li key={f.title} className="rounded-2xl bg-white p-6 shadow-card">
              <span className="num mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-brand-wash text-sm font-semibold text-brand" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-ink-soft">{f.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="how-title" className="rounded-2xl bg-brand-wash p-6 sm:p-8">
        <h2 id="how-title" className="text-2xl font-semibold">
          How it works
        </h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s} className="flex items-start gap-3">
              <span className="num flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white" aria-hidden="true">
                {i + 1}
              </span>
              <span className="pt-1 text-ink-soft">{s}</span>
            </li>
          ))}
        </ol>
        <p className="mt-6 flex items-start gap-2 text-sm text-ink-soft">
          <span role="img" aria-label="Tip">
            💡
          </span>
          <span>
            New to capital ratios? Switch on <strong className="text-ink">Learning mode</strong> at the top of the page to
            see a short explanation next to every input and result.
          </span>
        </p>
      </section>
    </div>
  );
}
