// Demo tests for lesson i08 (docs/architecture/lessons-m14-spec.md section i08
// Tests): the Good custom hook gives both panels their own working state; the
// hook-in-condition variant shows the error boundary message after the toggle;
// the shared-state-assumption variant shows two different values. React logs a
// caught render error to the Console, so the test silences console.error and
// restores it afterwards.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  goodUseOnlineStatusVariant,
  hookInConditionVariant,
  sharedStateAssumptionVariant,
} from './variants';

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

it('both panels work with their own copy of the custom hook state', async () => {
  const user = userEvent.setup();
  render(
    <DemoLab Demo={goodUseOnlineStatusVariant.Demo} controls={['mount', 'strict']} />,
  );
  await screen.findByRole('heading', { name: 'Inbox' });

  const inbox = screen.getByRole('region', { name: 'Inbox' });
  const digest = screen.getByRole('region', { name: 'Digest' });
  expect(within(inbox).getByText('Inbox messages: 2')).toBeDefined();
  expect(within(digest).getByText('Digest messages: 2')).toBeDefined();

  await user.type(within(inbox).getByLabelText('Draft for Inbox'), 'hello');
  await user.click(within(inbox).getByRole('button', { name: 'Send from Inbox' }));

  expect(within(inbox).getByText('Inbox messages: 3')).toBeDefined();
  expect(within(inbox).getByText(/hello/)).toBeDefined();
  // The Digest calls the same hook but keeps its own state.
  expect(within(digest).getByText('Digest messages: 2')).toBeDefined();
  expect(within(digest).queryByText(/hello/)).toBeNull();

  await user.type(within(digest).getByLabelText('Draft for Digest'), 'there');
  await user.click(within(digest).getByRole('button', { name: 'Send from Digest' }));

  expect(within(digest).getByText('Digest messages: 3')).toBeDefined();
  expect(within(inbox).getByText('Inbox messages: 3')).toBeDefined();
});

it('the hook-in-condition variant shows the boundary message after the toggle', async () => {
  render(
    <DemoLab Demo={hookInConditionVariant.Demo} controls={['mount', 'strict']} />,
  );
  await screen.findByRole('heading', { name: 'One toggle, two hook lists' });

  fireEvent.click(screen.getByRole('button', { name: 'Hide draft box' }));

  const box = await screen.findByRole('alert');
  expect(box.textContent).toContain('Error boundary');
  expect(box.textContent).toMatch(/Rendered fewer hooks than expected/);
  // The table names the slot the error is about.
  expect(screen.getByText(/slot 2 was 'draft', now 'scroll'/)).toBeDefined();
});

it('the shared-state-assumption variant shows two different values', async () => {
  render(
    <DemoLab Demo={sharedStateAssumptionVariant.Demo} controls={['mount', 'strict']} />,
  );
  await screen.findByRole('heading', { name: 'Inbox' });

  fireEvent.click(screen.getByRole('button', { name: 'Add a message to Inbox' }));

  expect(await screen.findByText('Inbox messages: 3')).toBeDefined();
  // The Digest reads the state of its own call to the hook: still two.
  expect(screen.getByText('Digest messages: 2')).toBeDefined();
});

it('the hook-in-condition variant logs only the errors plain React logs', async () => {
  render(
    <DemoLab Demo={hookInConditionVariant.Demo} controls={['mount', 'strict']} />,
  );
  await screen.findByRole('heading', { name: 'One toggle, two hook lists' });
  fireEvent.click(screen.getByRole('button', { name: 'Hide draft box' }));
  await screen.findByRole('alert');

  const logged = vi.mocked(console.error).mock.calls.map((call) => call.map(String).join(' '));
  expect(logged.join('\n')).toMatch(/Rendered fewer hooks than expected/);
  // The lab wrapper's own hooks must not add these two warnings.
  expect(logged.join('\n')).not.toMatch(/change in the order of Hooks|final argument/);
});
