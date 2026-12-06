// Demo tests for lesson i10 (docs/architecture/lessons-m14-spec.md section i10
// Tests): the Good variant replaces only the widget that throws; the
// one-boundary-for-all variant replaces every widget; the
// boundary-misses-handler variant leaves the fallback empty and lets the
// window error listener show the message. React logs the caught render error
// to the Console, so the tests silence console.error and restore it afterwards.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  boundaryMissesHandlerVariant,
  safeWidgetsVariant,
  i10Variants,
  oneBoundaryForAllVariant,
} from './variants';

const CONTROLS = ['mount'] as const;

beforeEach(() => {
  // React 19 reports a render error caught by a boundary with console.error;
  // the demo shows its own box, so keep the test output quiet.
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  vi.restoreAllMocks();
});

function renderDemo(Demo: (typeof i10Variants)[number]['Demo']) {
  return render(<DemoLab Demo={Demo} controls={[...CONTROLS]} />);
}

it('renders every i10 variant in DemoLab', async () => {
  for (const variant of i10Variants) {
    const view = renderDemo(variant.Demo);

    expect(await screen.findByRole('heading', { level: 3 })).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good variant shows a fallback for one widget only and resets it', async () => {
  renderDemo(safeWidgetsVariant.Demo);
  await screen.findByRole('heading', { name: 'Room: the north wall' });

  fireEvent.click(screen.getByRole('button', { name: 'Break the reactions widget' }));

  const alert = await screen.findByRole('alert');
  expect(alert.textContent).toContain('This widget stopped');
  expect(alert.textContent).toContain('The reactions widget could not read the room.');
  // Only the broken widget is replaced; the other two widgets keep rendering.
  expect(screen.getAllByRole('alert')).toHaveLength(1);
  expect(screen.getByRole('heading', { name: 'Room: the north wall' })).toBeDefined();
  expect(screen.getByRole('heading', { name: 'Composer' })).toBeDefined();
  expect(screen.queryByRole('heading', { name: 'Reactions' })).toBeNull();

  fireEvent.click(within(alert).getByRole('button', { name: 'Try again' }));
  await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
  expect(screen.getByRole('heading', { name: 'Reactions' })).toBeDefined();

  // The rest of the chat still works after the reset.
  fireEvent.click(screen.getByRole('button', { name: 'Send a message' }));
  expect(await screen.findByText('Messages sent: 1')).toBeDefined();

  // The click-handler error is caught by try/catch, not by a boundary.
  fireEvent.click(screen.getByRole('button', { name: 'Send an empty message' }));
  expect(
    await screen.findByText('Caught in the click handler: The message is empty.'),
  ).toBeDefined();
  expect(screen.queryByRole('alert')).toBeNull();
});

it('the one-boundary-for-all variant replaces every widget with one fallback', async () => {
  renderDemo(oneBoundaryForAllVariant.Demo);
  await screen.findByRole('heading', { name: 'Room: the north wall' });
  expect(screen.getByRole('heading', { name: 'Members' })).toBeDefined();

  fireEvent.click(screen.getByRole('button', { name: 'Break the reactions widget' }));

  const alert = await screen.findByRole('alert');
  expect(alert.textContent).toContain('The whole panel stopped');
  expect(alert.textContent).toContain('The reactions widget could not read the room.');
  // None of the widgets remain: the one boundary swapped its whole subtree.
  expect(screen.queryByRole('heading', { name: 'Room: the north wall' })).toBeNull();
  expect(screen.queryByRole('heading', { name: 'Reactions' })).toBeNull();
  expect(screen.queryByRole('heading', { name: 'Members' })).toBeNull();
});

it('the boundary-misses-handler variant leaves the fallback empty and reaches the window', async () => {
  renderDemo(boundaryMissesHandlerVariant.Demo);
  await screen.findByRole('heading', { name: 'Composer' });
  // DemoLab mounts the demo in its own root outside act, so the heading can be
  // on screen before the demo's effect attaches the window listener. Wait for
  // the demo's marker so the click below cannot outrun the listener.
  await screen.findByText('Window listener: ready');

  expect(screen.getByText('Reached window, not the boundary: (nothing yet)')).toBeDefined();

  fireEvent.click(screen.getByRole('button', { name: 'Send the message' }));

  expect(
    await screen.findByText(
      'Reached window, not the boundary: The message could not be sent.',
    ),
  ).toBeDefined();
  // The boundary never saw the error, so its fallback does not appear.
  expect(screen.queryByRole('alert')).toBeNull();
  expect(screen.getByRole('heading', { name: 'Composer' })).toBeDefined();
});
