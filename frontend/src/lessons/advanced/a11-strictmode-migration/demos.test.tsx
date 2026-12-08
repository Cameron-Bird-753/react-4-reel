// Demo tests for lesson a11 (docs/architecture/lessons-m16-spec.md section a11
// Tests): the Good analytics effect records one event with StrictMode on even
// though the effect runs setup, cleanup and setup again; the
// effect-not-idempotent variant sends two. The legacy-api-call demo proves the
// live defaultProps result the lesson claims: React 19 ignores defaultProps on
// a function component, so the fallback text is missing. StrictMode is
// explicit in the two effect tests so the double setup is part of the test,
// and every variant also mounts through DemoLab (StrictMode off by default).
import { StrictMode } from 'react';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { resetUiPrefs } from '../../../app/uiPrefs';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  a11Variants,
  effectNotIdempotentVariant,
  goodAnalyticsVariant,
  legacyApiCallVariant,
} from './variants';

const CONTROLS = ['mount', 'strict'] as const;

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  // No global test setup: this file renders DemoLabs and relies on the
  // StrictMode default, so reset the store and storage here.
  resetUiPrefs();
  window.localStorage.clear();
});

function eventLog(): HTMLElement {
  return screen.getByRole('list', { name: 'Analytics event log' });
}

it('renders every a11 variant in DemoLab', async () => {
  for (const variant of a11Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={[...CONTROLS]} />);

    expect(await screen.findByRole('heading', { level: 3 })).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good analytics effect records one event with StrictMode on, after two setups', () => {
  render(
    <StrictMode>
      <goodAnalyticsVariant.Demo />
    </StrictMode>,
  );

  // StrictMode really ran the effect twice: two setups, one cleanup.
  expect(screen.getByText('Effect setups: 2')).toBeDefined();
  expect(screen.getByText('Effect cleanups: 1')).toBeDefined();
  expect(screen.getByText('Analytics sends attempted: 2')).toBeDefined();

  // The stable id makes the second send a no-op, and the cleanup leaves one
  // visibility listener.
  expect(screen.getByText('Analytics events recorded: 1')).toBeDefined();
  expect(screen.getByText('Visibility listeners: 1')).toBeDefined();
  expect(within(eventLog()).getAllByRole('listitem')).toHaveLength(1);

  // The migration checklist names the removals and links the upgrade guide.
  const checklist = screen.getByRole('region', { name: 'React 19 migration checklist' });
  expect(within(checklist).getAllByRole('link')).toHaveLength(12);
  expect(within(checklist).getByText('ReactDOM.render')).toBeDefined();
});

it('the effect-not-idempotent variant sends two events with StrictMode on', () => {
  render(
    <StrictMode>
      <effectNotIdempotentVariant.Demo />
    </StrictMode>,
  );

  expect(screen.getByText('Effect setups: 2')).toBeDefined();
  expect(screen.getByText('Analytics events sent: 2')).toBeDefined();
  expect(within(eventLog()).getAllByRole('listitem')).toHaveLength(2);
});

it('the legacy-api-call demo shows defaultProps ignored for a function component', () => {
  render(<legacyApiCallVariant.Demo />);

  // React 19 really does ignore defaultProps here: the fallback is missing.
  expect(screen.getByText('Card owner: (missing)')).toBeDefined();
  expect(screen.queryByText('Card owner: QA Engineer')).toBeNull();

  // The removed calls are described as text, with the replacement code.
  expect(screen.getByRole('region', { name: 'Removed: ReactDOM.render' })).toBeDefined();
  expect(screen.getByRole('region', { name: 'Removed: string refs' })).toBeDefined();
  expect(
    screen.getByRole('region', { name: 'Ignored: defaultProps on a function component' }),
  ).toBeDefined();
});
