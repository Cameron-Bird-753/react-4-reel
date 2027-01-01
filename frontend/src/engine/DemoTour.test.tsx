import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { UI_PREFS_KEY, getUiPrefs, resetUiPrefs, setUiPrefs } from '../app/uiPrefs';
import { DemoTour } from './DemoTour';

// There is no global test setup: every test that touches the store resets it
// and the storage it reads (usability-spec section 2).
afterEach(() => {
  cleanup();
  resetUiPrefs();
  window.localStorage.clear();
});

it('shows the section 8 text, the guide link and Got it by default', () => {
  render(<DemoTour />);

  const tour = screen.getByRole('region', { name: 'How to read this demo' });
  expect(
    within(tour).getByRole('heading', { level: 2, name: 'How to read this demo' }),
  ).toBeDefined();
  expect(tour.textContent).toContain(
    'The demo on the right is the code on the left, running for real. Use it, then read the four tabs:',
  );
  expect(tour.textContent).toContain('DOM: the real page elements.');
  expect(tour.textContent).toContain('Timeline: every step React takes, in order.');
  expect(tour.textContent).toContain("Render map: the demo's components as boxes.");
  expect(tour.textContent).toContain('State & leaks: hook values now');
  expect(tour.textContent).toContain("Three steps: 1. Read 'What you are looking at'.");

  const link = within(tour).getByRole('link', { name: 'How React updates' });
  expect(link.getAttribute('href')).toBe('#/react-cycle');
  expect(within(tour).getByRole('button', { name: 'Got it' })).toBeDefined();
});

it('Got it hides the box, stores the flag and leaves the reopen button', () => {
  render(<DemoTour />);

  fireEvent.click(screen.getByRole('button', { name: 'Got it' }));

  expect(screen.queryByRole('region', { name: 'How to read this demo' })).toBeNull();
  expect(getUiPrefs().demoTourDismissed).toBe(true);
  expect(JSON.parse(window.localStorage.getItem(UI_PREFS_KEY) ?? 'null')).toMatchObject({
    demoTourDismissed: true,
  });
  expect(screen.getByRole('button', { name: 'How to read this demo' })).toBeDefined();
});

it('the reopen button shows the box again without changing the stored value', () => {
  render(<DemoTour />);
  fireEvent.click(screen.getByRole('button', { name: 'Got it' }));

  fireEvent.click(screen.getByRole('button', { name: 'How to read this demo' }));

  const tour = screen.getByRole('region', { name: 'How to read this demo' });
  expect(within(tour).getByRole('button', { name: 'Got it' })).toBeDefined();
  expect(getUiPrefs().demoTourDismissed).toBe(true);
});

it('shows only the reopen button when the stored value says dismissed', () => {
  setUiPrefs({ demoTourDismissed: true });

  render(<DemoTour />);

  expect(screen.queryByRole('region', { name: 'How to read this demo' })).toBeNull();
  expect(screen.getByRole('button', { name: 'How to read this demo' })).toBeDefined();
});
