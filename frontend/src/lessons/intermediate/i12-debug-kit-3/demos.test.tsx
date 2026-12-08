// Demo tests for lesson i12 (docs/architecture/lessons-m14-spec.md section i12
// Tests): the Good Team Chat keeps one subscription after room switches and
// returns focus to the opener when the room-details dialog closes. The Bad app
// makes at least three of the six seeded bugs visible: the room list re-renders
// on every keystroke (i07), a room switch leaves two sockets and two deliveries
// (i09), the presence count is stale in the first render (i02), focus falls to
// the page body after the dialog (i04), the whole chat is replaced when the
// reactions widget throws (i10) and hiding the draft box changes the hook list
// (i08).
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { resetUiPrefs } from '../../../app/uiPrefs';
import { labBus } from '../../../lab/bus';
import type { Resource } from '../../../lab/resources';
import { labResources } from '../../../lab/resources';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import { LIVE_INTERVAL_MS as BAD_INTERVAL_MS } from './seeded-chat-bugs.bad';
import { LIVE_INTERVAL_MS as GOOD_INTERVAL_MS } from './TeamChat.good';
import {
  goodTeamChatVariant,
  i12Variants,
  seededChatBugsVariant,
} from './variants';

const CONTROLS = ['mount', 'strict', 'slowNetwork', 'step'] as const;

beforeEach(() => {
  // Only the timers are faked: the bus and DemoLab work in microtasks.
  vi.useFakeTimers({
    toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'],
  });
  labBus.clear();
  labValues.clear();
  labResources.clear();
});

afterEach(async () => {
  cleanup();
  // DemoLab's teardown is a microtask; finish it while the fake timers are
  // still installed so the tracker restores the functions it captured.
  await flushMicrotasks();
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.restoreAllMocks();
  labBus.clear();
  labValues.clear();
  labResources.clear();
  // No global test setup: this file renders DemoLabs and relies on the
  // StrictMode default, so reset the store and storage here.
  resetUiPrefs();
  window.localStorage.clear();
});

async function flushMicrotasks(): Promise<void> {
  await act(async () => {
    for (let turn = 0; turn < 12; turn += 1) {
      await Promise.resolve();
    }
  });
}

async function tick(ms: number): Promise<void> {
  await act(async () => {
    vi.advanceTimersByTime(ms);
  });
}

function renderDemo(Demo: (typeof i12Variants)[number]['Demo']) {
  return render(<DemoLab Demo={Demo} controls={[...CONTROLS]} />);
}

function aliveSubscriptions(): Resource[] {
  return labResources
    .getSnapshot()
    .resources.filter((resource) => resource.alive && resource.type === 'subscription');
}

function numberOf(text: string | null | undefined): number {
  const match = text?.match(/\d+/);
  return match ? Number(match[0]) : -1;
}

function chooseRoom(room: string) {
  fireEvent.change(screen.getByLabelText('Room'), { target: { value: room } });
}

it('renders every i12 variant in DemoLab', async () => {
  for (const variant of i12Variants) {
    const view = renderDemo(variant.Demo);
    await flushMicrotasks();

    expect(screen.getByRole('heading', { level: 3 })).toBeDefined();

    view.unmount();
    await flushMicrotasks();
    // The Bad app keeps a socket alive on purpose; a test never carries it
    // into the next variant.
    vi.clearAllTimers();
  }
});

it('the Good variant keeps one subscription and one copy per message after two switches', async () => {
  renderDemo(goodTeamChatVariant.Demo);
  await flushMicrotasks();

  expect(screen.getByText('Messages received: 0')).toBeDefined();
  expect(aliveSubscriptions()).toHaveLength(1);
  expect(aliveSubscriptions()[0]?.label).toBe('socket room the north wall');

  chooseRoom('the gatehouse');
  chooseRoom('the kitchens');
  await flushMicrotasks();

  // The cleanup ran before each new effect: one socket, the new room's.
  expect(aliveSubscriptions()).toHaveLength(1);
  expect(aliveSubscriptions()[0]?.label).toBe('socket room the kitchens');

  await tick(GOOD_INTERVAL_MS);
  expect(screen.getByText('Messages received: 1')).toBeDefined();
  expect(
    within(screen.getByRole('list', { name: 'Live messages' })).getAllByRole('listitem'),
  ).toHaveLength(1);
});

it('the Good variant returns focus to the button that opened the room details', async () => {
  renderDemo(goodTeamChatVariant.Demo);
  await flushMicrotasks();

  const opener = screen.getByRole('button', { name: 'Open room details' });
  fireEvent.click(opener);
  expect(document.activeElement).toBe(screen.getByLabelText('Room note'));

  fireEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(document.activeElement).toBe(opener);
});

it('the Bad room list re-renders on every keystroke (i07 context value)', async () => {
  renderDemo(seededChatBugsVariant.Demo);
  await flushMicrotasks();

  const before = numberOf(screen.getByText(/Room list renders:/).textContent);
  fireEvent.change(screen.getByLabelText('Draft message'), {
    target: { value: 'hello' },
  });
  const after = numberOf(screen.getByText(/Room list renders:/).textContent);

  expect(after).toBeGreaterThan(before);
});

it('the Bad room switch leaves two sockets and two message copies (i09)', async () => {
  renderDemo(seededChatBugsVariant.Demo);
  await flushMicrotasks();

  // StrictMode is off by default, so the count is the section's: one mount,
  // one switch, two subscriptions.
  expect(screen.getByText('Subscriptions started: 1')).toBeDefined();

  chooseRoom('the gatehouse');
  await flushMicrotasks();
  expect(screen.getByText('Subscriptions started: 2')).toBeDefined();

  await tick(BAD_INTERVAL_MS);
  expect(screen.getByText('Messages received: 2')).toBeDefined();
  expect(
    within(screen.getByRole('list', { name: 'Leaked messages' })).getAllByRole('listitem'),
  ).toHaveLength(2);
});

it('the Bad presence count is stale in the first render (i02)', async () => {
  renderDemo(seededChatBugsVariant.Demo);
  await flushMicrotasks();

  expect(screen.getByText(/People online: 2/)).toBeDefined();
  const stale = numberOf(screen.getByText(/Old presence count on screen:/).textContent);
  expect(stale).toBeGreaterThan(0);
});

it('the Bad dialog leaves focus on the page body after close (i04)', async () => {
  renderDemo(seededChatBugsVariant.Demo);
  await flushMicrotasks();

  fireEvent.click(screen.getByRole('button', { name: 'Open room details' }));
  expect(document.activeElement).toBe(screen.getByLabelText('Room note'));

  fireEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(document.activeElement).toBe(document.body);
});

it('the Bad whole chat is replaced when the reactions widget throws (i10)', async () => {
  const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  renderDemo(seededChatBugsVariant.Demo);
  await flushMicrotasks();

  fireEvent.click(screen.getByRole('button', { name: 'Break the reactions widget' }));

  expect(screen.getByText('The whole Team Chat stopped')).toBeDefined();
  expect(screen.getByText('The reactions widget could not read the room.')).toBeDefined();
  expect(screen.queryByRole('heading', { name: 'Rooms' })).toBeNull();
  errorSpy.mockRestore();
});

it('the Bad composer changes its hook list when the draft box is hidden (i08)', async () => {
  const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  renderDemo(seededChatBugsVariant.Demo);
  await flushMicrotasks();

  fireEvent.click(screen.getByRole('button', { name: 'Hide draft box' }));

  expect(
    screen.getByText(/Rendered fewer hooks than expected/i),
  ).toBeDefined();
  expect(screen.getByText('Composer: this part stopped')).toBeDefined();
  errorSpy.mockRestore();
});
