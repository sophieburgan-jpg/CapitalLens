import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import LearningToggle from './LearningToggle';

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/calculator', label: 'Calculator', end: false },
  { to: '/results', label: 'Results', end: false },
  { to: '/guide', label: 'Basel 3.1 guide', end: false },
];

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-40 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2">
        Skip to content
      </a>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4 sm:px-6">
          <NavLink to="/" className="flex items-center gap-2.5" aria-label="CapitalLens home">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <circle cx="10.5" cy="10.5" r="6" />
                <path d="m15 15 5 5" />
                <path d="M8 12.5v-2M10.5 12.5v-4M13 12.5v-3" />
              </svg>
            </span>
            <span className="font-display text-xl font-semibold tracking-tight">CapitalLens</span>
          </NavLink>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <nav aria-label="Main">
            <ul className="flex flex-wrap gap-1 text-sm font-medium">
              {NAV.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `block rounded-lg px-3 py-2 transition-colors ${
                        isActive ? 'bg-brand-wash text-brand-dark' : 'text-ink-soft hover:bg-slate-100 hover:text-ink'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <LearningToggle />
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-ink-muted sm:px-6">
          <p>
            <strong className="font-semibold text-ink-soft">Educational tool only.</strong> CapitalLens uses a simplified
            model of the PRA&rsquo;s Basel 3.1 rules. It is not financial, investment or regulatory advice.
          </p>
        </div>
      </footer>
    </div>
  );
}
