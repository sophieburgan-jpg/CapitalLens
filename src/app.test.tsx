// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import App from './App';

beforeAll(() => {
  // jsdom has no ResizeObserver, which the chart library uses to size charts.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  window.scrollTo = () => {};
});

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  window.location.hash = '';
});

afterEach(cleanup);

/** Opens the app at a hash route, with the disclaimer already accepted unless asked otherwise. */
function open(hash = '', { acceptDisclaimer = true } = {}) {
  if (acceptDisclaimer) sessionStorage.setItem('capitallens.disclaimerAccepted', 'v1');
  window.location.hash = hash;
  return render(<App />);
}

describe('disclaimer', () => {
  it('shows on a new visit, ignores Esc and closes with "I understand"', () => {
    open('', { acceptDisclaimer: false });
    const dialog = screen.getByRole('dialog', { name: 'An educational tool, not advice' });
    expect(dialog).toBeTruthy();
    expect(document.activeElement?.textContent).toBe('I understand');

    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'I understand' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(sessionStorage.getItem('capitallens.disclaimerAccepted')).toBe('v1');
  });

  it('does not show again in the same visit', () => {
    open();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('results', () => {
  it('shows the reference bank results', async () => {
    open('#/results');
    expect(await screen.findByRole('heading', { name: 'Results', level: 1 })).toBeTruthy();
    expect(screen.getAllByText('13.79%').length).toBeGreaterThan(0);
    expect(screen.getAllByText('10.125%').length).toBeGreaterThan(0);
    expect(screen.getAllByText('3.67pp').length).toBeGreaterThan(0);
    expect(screen.getAllByText('£2.66bn').length).toBeGreaterThan(0);
    expect(screen.getAllByText('£26.3bn').length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'Above requirement' })).toBeTruthy();
  });

  it('loads inputs from a shared link, says so, and tidies the address', async () => {
    open('#/results?cet1=8&cr=55&mr=5&or=10&sa=100&p2a=2&ccyb=2&sys=0&s=0&y=2030&mode=all');
    await screen.findByRole('heading', { name: 'Results', level: 1 });
    expect(screen.getAllByText('11.03%').length).toBeGreaterThan(0); // 8 ÷ 72.5
    expect(screen.getByText(/use the inputs from the link you opened/)).toBeTruthy();
    expect(window.location.hash).toBe('#/results');
  });

  it('ignores a link with an invalid value and falls back to saved inputs', async () => {
    open('#/results?cet1=-8&cr=55&mr=5&or=10&sa=100&p2a=2&ccyb=2&sys=0&s=0&y=2030&mode=all');
    await screen.findByRole('heading', { name: 'Results', level: 1 });
    expect(screen.getByText(/missing or invalid inputs, so it was ignored/)).toBeTruthy();
    expect(screen.getAllByText('13.79%').length).toBeGreaterThan(0);
  });
});

describe('calculator', () => {
  it('updates the live summary as inputs change', () => {
    open('#/calculator');
    fireEvent.change(screen.getByLabelText('CET1 capital'), { target: { value: '8' } });
    const summary = screen.getByRole('complementary', { name: 'Live summary' });
    expect(summary.textContent).toContain('11.03%');
    expect(summary.textContent).toContain('Close to requirement');
  });

  it('shows an error and no results for an invalid value', () => {
    open('#/calculator');
    fireEvent.change(screen.getByLabelText('Pillar 2A'), { target: { value: '11' } });
    expect(screen.getByText('Enter 10% or less.')).toBeTruthy();
    expect(screen.getByText(/One field needs attention/)).toBeTruthy();
  });

  it('shows the 💡 panels only in Learning mode', () => {
    open('#/calculator');
    expect(screen.queryAllByRole('img', { name: 'Explanation' })).toHaveLength(0);
    fireEvent.click(screen.getByRole('switch', { name: 'Learning mode' }));
    expect(screen.getAllByRole('img', { name: 'Explanation' }).length).toBeGreaterThan(0);
  });
});

describe('guide', () => {
  it('filters the glossary as you type', () => {
    open('#/guide');
    const search = screen.getByLabelText('Search the glossary');
    act(() => {
      fireEvent.change(search, { target: { value: 'MDA' } });
    });
    expect(screen.getByText(/terms? found/).textContent).toMatch(/^\d+ terms? found$/);
    // Matches are highlighted, including in the "Maximum distributable amount (MDA)" term.
    const marks = screen.getAllByText('MDA', { selector: 'mark' });
    expect(marks.some((m) => m.closest('dt')?.textContent === 'Maximum distributable amount (MDA)')).toBe(true);

    fireEvent.change(search, { target: { value: 'zebra' } });
    expect(screen.getByText(/No terms match/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect((search as HTMLInputElement).value).toBe('');
  });
});
