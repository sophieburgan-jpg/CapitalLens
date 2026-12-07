import { useRef } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import DisclaimerModal from './components/DisclaimerModal';
import Layout from './components/Layout';
import CalculatorPage from './pages/CalculatorPage';
import GuidePage from './pages/GuidePage';
import HomePage from './pages/HomePage';
import ResultsPage from './pages/ResultsPage';
import { CalculatorProvider } from './state/CalculatorContext';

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
              <Route path="results" element={<ResultsPage />} />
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
