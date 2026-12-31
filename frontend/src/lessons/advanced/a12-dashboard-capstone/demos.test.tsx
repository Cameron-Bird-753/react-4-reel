// Demo tests for lesson a12 (docs/architecture/lessons-m16-spec.md section a12
// Tests): the Good dashboard has no duplicate ids and records one analytics
// event with StrictMode on; the Bad dashboard shows at least four of its eight
// seeded bugs in the tests below (duplicate ids, a div without dialog
// semantics, a non-idempotent effect, an optimistic name with no rollback, memo
// rows with new props, a torn live feed and the guarded promise in render).
// The save requests use a fixed short network delay so the tests stay quiet and
// never depend on the default slider value.
//
// The Bad dashboard mounts its promise-in-render widget immediately, so every
// Bad render goes through an awaited async act: the retry loop suspends and
// React only schedules the next attempt inside that scope (lesson a06 makes the
// same point about the looping Bad demo). StrictMode is explicit in the
// analytics tests so the double setup is part of the test.
import { StrictMode } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { DEFAULT_NETWORK_DELAY_MS, labSettings } from '../../../lab/settings';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  a12Variants,
  goodDashboardVariant,
  seededBugsVariant,
} from './variants';

const CONTROLS = ['mount', 'strict', 'slowNetwork', 'step'] as const;
const TEST_DELAY_MS = 20;
const GUARD_TEXT = /Stopped after 10 requests/;

beforeEach(() => {
  labSettings.set({ networkDelayMs: TEST_DELAY_MS });
});

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  labSettings.set({ networkDelayMs: DEFAULT_NETWORK_DELAY_MS });
});

// The Bad dashboard's promise loop needs an awaited act around the mount;
// otherwise React leaves its retry work outside the act scope. Wait for the
// guard message, so the rest of the test starts from a settled dashboard.
async function renderBad(): Promise<void> {
  await act(async () => {
    render(<seededBugsVariant.Demo />);
  });
  await screen.findByText(GUARD_TEXT, undefined, { timeout: 2000 });
}

it('renders every a12 variant in DemoLab', async () => {
  for (const variant of a12Variants) {
    let view: ReturnType<typeof render> | undefined;
    await act(async () => {
      view = render(<DemoLab Demo={variant.Demo} controls={[...CONTROLS]} />);
    });

    expect(await screen.findByRole('heading', { level: 3 })).toBeDefined();
    if (variant.kind === 'bad') {
      // The Bad variant's guarded promise loop settles inside this test.
      await screen.findByText(GUARD_TEXT, undefined, { timeout: 2000 });
    }

    view?.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good dashboard has no duplicate ids and every label finds its own input', async () => {
  const user = userEvent.setup();
  const Good = goodDashboardVariant.Demo;
  const view = render(<Good />);

  fireEvent.click(screen.getByRole('button', { name: 'Open widget settings' }));

  const ids = Array.from(view.container.querySelectorAll('[id]')).map((element) => element.id);
  expect(new Set(ids).size).toBe(ids.length);

  const copyA = screen.getByLabelText('Name (copy A)');
  const copyB = screen.getByLabelText('Name (copy B)');
  await user.click(screen.getByText('Name (copy B)'));
  expect(document.activeElement).toBe(copyB);
  expect(document.activeElement).not.toBe(copyA);
});

it('the Good dialog still closes on Escape after a click on its plain text', async () => {
  const user = userEvent.setup();
  const Good = goodDashboardVariant.Demo;
  render(<Good />);

  await user.click(screen.getByRole('button', { name: 'Open widget settings' }));
  await user.click(screen.getByRole('heading', { name: 'Widget settings' }));
  await user.keyboard('{Escape}');

  expect(screen.queryByRole('dialog')).toBeNull();
});

it('the Good analytics effect records one event with StrictMode on', async () => {
  const Good = goodDashboardVariant.Demo;
  render(
    <StrictMode>
      <Good />
    </StrictMode>,
  );

  // StrictMode ran the effect twice: two setups, two attempts, one event.
  expect(await screen.findByText('Effect setups: 2')).toBeDefined();
  expect(screen.getByText('Analytics sends attempted: 2')).toBeDefined();
  expect(screen.getByText('Analytics events recorded: 1')).toBeDefined();
});

it('the Bad settings overlay has no dialog role and its second label focuses the first input', async () => {
  await renderBad();
  const user = userEvent.setup();

  fireEvent.click(screen.getByRole('button', { name: 'Open widget settings' }));

  // Bug 6 (a09): the overlay is a div, so there is no dialog to find.
  expect(screen.queryByRole('dialog')).toBeNull();

  // Bug 7 (a10): both labels point at id "widget-name", so the second label
  // focuses the first copy's input.
  const firstInput = document.getElementById('widget-name');
  await user.click(screen.getByText('Name (copy B)'));
  expect(document.activeElement).toBe(firstInput);
});

it('the Bad analytics effect sends twice with StrictMode on', async () => {
  const Bad = seededBugsVariant.Demo;
  await act(async () => {
    render(
      <StrictMode>
        <Bad />
      </StrictMode>,
    );
  });

  expect(await screen.findByText('Analytics events sent: 2')).toBeDefined();
  // Wait for the guarded promise loop, so no retry is left outside an act scope.
  expect(await screen.findByText(GUARD_TEXT, undefined, { timeout: 2000 })).toBeDefined();
});

it('the Bad optimistic name stays after a rejected save', async () => {
  await renderBad();
  fireEvent.click(screen.getByRole('button', { name: 'Open widget settings' }));

  fireEvent.click(screen.getByLabelText('Server rejects the save'));
  fireEvent.change(screen.getByLabelText('New widget name'), {
    target: { value: 'Broken name' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Save name' }));

  const alert = await screen.findByRole('alert');
  expect(alert.textContent).toContain('but the name stayed');
  // Bug 4 (a07): the wrong name is never rolled back.
  expect(screen.getByText('Widget name: Broken name')).toBeDefined();
});

it('the Bad memo rows re-render on every filter keystroke', async () => {
  await renderBad();

  function rowRenders(): number {
    const text = screen.getByText(/^Requests renders: /).textContent ?? '';
    const match = text.match(/(\d+)$/);
    expect(match).not.toBeNull();
    return match ? Number(match[1]) : Number.NaN;
  }

  const before = rowRenders();
  fireEvent.change(screen.getByRole('searchbox', { name: 'Filter widgets' }), {
    target: { value: 'w' },
  });
  // Bug 1 (a02): a new style object and a new handler defeat memo.
  expect(rowRenders()).toBeGreaterThan(before);
});

it('the Bad live feed shows two values in one commit after a burst', async () => {
  await renderBad();

  fireEvent.click(screen.getByRole('button', { name: 'Send a burst of feed updates' }));

  // Bug 5 (a08): the north copy updates at once, the south copy waits for its
  // slow chart, so both numbers are on screen together.
  expect(screen.getByText('North feed: 15')).toBeDefined();
  expect(screen.getByText('South feed: 12')).toBeDefined();
});

it('the Bad promise-in-render widget reaches its guard message', async () => {
  await renderBad();

  // Bug 3 (a06): a new promise every render, stopped by the guard.
  expect(screen.getByText(GUARD_TEXT)).toBeDefined();
  expect(screen.getByText('Requests started: 10')).toBeDefined();
});
