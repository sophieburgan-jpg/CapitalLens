import { useEffect, useRef, useState, type RefObject } from 'react';
import { readSession, STORAGE_KEYS, writeSession } from '../state/storage';

/** Bump this when the wording changes. */
export const DISCLAIMER_VERSION = 'v1';

/**
 * Educational-use disclaimer shown every time the site is opened in a new tab or window,
 * on any page (including shared links). Acceptance is kept in sessionStorage, so it does not
 * reappear while moving between pages in the same visit.
 * It can only be closed with "I understand" – not by Esc or clicking outside.
 * If storage is blocked it appears on every page load.
 */
export default function DisclaimerModal({ backgroundRef }: { backgroundRef: RefObject<HTMLElement> }) {
  const [open, setOpen] = useState(() => readSession(STORAGE_KEYS.disclaimer) !== DISCLAIMER_VERSION);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const bg = backgroundRef.current;
    if (!open || !bg) return;
    bg.setAttribute('inert', '');
    bg.setAttribute('aria-hidden', 'true');
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    buttonRef.current?.focus();
    return () => {
      bg.removeAttribute('inert');
      bg.removeAttribute('aria-hidden');
      document.body.style.overflow = prevOverflow;
    };
  }, [open, backgroundRef]);

  if (!open) return null;

  const accept = () => {
    writeSession(STORAGE_KEYS.disclaimer, DISCLAIMER_VERSION);
    setOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="disclaimer-title"
        aria-describedby="disclaimer-body"
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-card sm:p-8"
        onKeyDown={(e) => {
          // The only control is the button: keep focus on it and ignore Esc.
          if (e.key === 'Tab') {
            e.preventDefault();
            buttonRef.current?.focus();
          }
          if (e.key === 'Escape') e.preventDefault();
        }}
      >
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-wash text-brand" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 10 12 5 2 10l10 5 10-5Z" />
            <path d="M6 12v5c3 2 9 2 12 0v-5" />
          </svg>
        </div>
        <h2 id="disclaimer-title" className="text-2xl font-semibold">
          An educational tool, not advice
        </h2>
        <div id="disclaimer-body" className="mt-3 space-y-3 text-ink-soft">
          <p>
            CapitalLens is an <strong className="text-ink">educational tool only</strong>. It uses a simplified model of
            the PRA&rsquo;s Basel 3.1 rules and example data.
          </p>
          <p>
            Its results are <strong className="text-ink">not financial, investment, regulatory or professional advice</strong>,
            and must not be used to make decisions about any real bank or investment.
          </p>
        </div>
        <button ref={buttonRef} type="button" onClick={accept} className="btn-primary mt-6 w-full sm:w-auto">
          I understand
        </button>
      </div>
    </div>
  );
}
