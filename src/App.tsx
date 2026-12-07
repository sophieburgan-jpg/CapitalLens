import { lazy, Suspense, useRef } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import DisclaimerModal from './components/DisclaimerModal';
import Layout from './components/Layout';
import CalculatorPage from './pages/CalculatorPage';
import GuidePage from './pages/GuidePage';
import HomePage from './pages/HomePage';
import { CalculatorProvider } from './state/CalculatorContext';

// The Results page is the only one that uses the chart library (Recharts), so it is loaded
// separately. The other pages open without downloading it.
const ResultsPage = lazy(() => import('./pages/ResultsPage'));

function PageLoading() {
  return (
    <p className="text-ink-muted" role="status">
      Loading…
    </p>
  );
}

export default function App() {
  // The disclaimer makes everything behind it inert while it is open.
  const appRef = useRef<HTMLDivElement>(null);

  return (
    <CalculatorProvider>
      <HashRouter>
        <div ref={appRef}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="calculator" element={<CalculatorPage />} />
              <Route
                path="results"
                element={
                  <Suspense fallback={<PageLoading />}>
                    <ResultsPage />
                  </Suspense>
                }
              />
              <Route path="guide" element={<GuidePage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </div>
        <DisclaimerModal backgroundRef={appRef} />
      </HashRouter>
    </CalculatorProvider>
  );
}
