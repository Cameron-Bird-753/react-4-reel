// Demo tests for lesson a07 (docs/architecture/lessons-m16-spec.md section a07
// Tests): the Good form shows the optimistic name, disables its submit button
// while the action is pending and rolls the name back after a failure; the
// hand-made optimistic variant keeps the wrong name; the form without a
// pending state sends two requests for two fast clicks. The network delay is
// fixed, so the pending state is still on screen when the test asserts it and
// the demos stay quiet. `act` wraps the waits because the fake requests settle
// after the event that started them.
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { labSettings, DEFAULT_NETWORK_DELAY_MS } from '../../../lab/settings';
import { DemoLab } from '../../../panels/DemoLab';
import {
  a07Variants,
  doubleSubmitVariant,
  goodSettingsVariant,
  noRollbackVariant,
} from './variants';

const CONTROLS = ['mount', 'strict', 'slowNetwork'] as const;
// Long enough that the pending button and the optimistic name are visible
// before the fake request settles.
const TEST_DELAY_MS = 300;

beforeEach(() => {
  labSettings.set({ networkDelayMs: TEST_DELAY_MS });
});

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  labSettings.set({ networkDelayMs: DEFAULT_NETWORK_DELAY_MS });
});

function renderDemo(Demo: (typeof a07Variants)[number]['Demo']) {
  return render(<DemoLab Demo={Demo} controls={[...CONTROLS]} />);
}

function fillName(name: string) {
  fireEvent.change(screen.getByRole('textbox', { name: 'New widget name' }), {
    target: { value: name },
  });
}

function rejectNextSave() {
  fireEvent.click(screen.getByRole('checkbox', { name: 'Server rejects the save' }));
}

it('renders the a07 settings demos in DemoLab', async () => {
  for (const variant of a07Variants) {
    const view = renderDemo(variant.Demo);
    await screen.findByRole('heading', { level: 3 });

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good form disables the button and rolls the optimistic name back after a failure', async () => {
  const GoodDemo = goodSettingsVariant.Demo;
  render(<GoodDemo />);

  expect(screen.getByText('Widget name: Ops grid')).toBeDefined();

  rejectNextSave();
  fillName('Renamed grid');
  fireEvent.click(screen.getByRole('button', { name: 'Save name' }));

  // The optimistic name appears before the server answers, and useFormStatus
  // disables the submit button for as long as the action is pending.
  expect(await screen.findByText('Widget name: Renamed grid')).toBeDefined();
  expect(screen.getByRole('button', { name: 'Saving...' })).toHaveProperty(
    'disabled',
    true,
  );

  const alert = await screen.findByRole('alert');
  expect(alert.textContent).toContain('rolled back');
  expect(screen.getByText('Widget name: Ops grid')).toBeDefined();
  expect(screen.getByRole('button', { name: 'Save name' })).toHaveProperty(
    'disabled',
    false,
  );
});

it('the no-rollback variant keeps the wrong name after the failure', async () => {
  const BadDemo = noRollbackVariant.Demo;
  render(<BadDemo />);

  rejectNextSave();
  fillName('Renamed grid');
  fireEvent.click(screen.getByRole('button', { name: 'Save name' }));

  const alert = await screen.findByRole('alert');
  expect(alert.textContent).toContain('was not rolled back');
  // The wrong result: the name that was never saved stays on screen.
  expect(screen.getByText('Widget name: Renamed grid')).toBeDefined();
  expect(screen.queryByText('Widget name: Ops grid')).toBeNull();
});

it('the double-submit variant sends two requests for two fast clicks', async () => {
  const BadDemo = doubleSubmitVariant.Demo;
  render(<BadDemo />);

  fillName('Renamed grid');
  const button = screen.getByRole('button', { name: 'Save name' });
  fireEvent.click(button);
  fireEvent.click(button);

  expect(screen.getByText('Requests sent: 2')).toBeDefined();
  expect(screen.getByText(/Two clicks sent two requests/)).toBeDefined();

  // Let both requests settle inside act so no update lands after the test.
  await act(async () => {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, TEST_DELAY_MS + 150);
    });
  });
  expect(screen.getByText('Widget name: Renamed grid')).toBeDefined();
});
