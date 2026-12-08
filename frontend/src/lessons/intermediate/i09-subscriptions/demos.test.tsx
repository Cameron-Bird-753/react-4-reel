// Demo tests for lesson i09 (docs/architecture/lessons-m14-spec.md section i09
// Tests, with fake timers): the Good variant keeps one subscription and one
// copy of each message after two room switches; the no-unsubscribe variant
// leaves a subscription per switch and duplicate messages; the
// subscribe-in-render variant stops itself after 20 subscriptions.
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { resetUiPrefs } from '../../../app/uiPrefs';
import { labBus } from '../../../lab/bus';
import type { Resource } from '../../../lab/resources';
import { labResources } from '../../../lab/resources';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import { LIVE_ROOM_INTERVAL_MS } from './LiveRoom.good';
import { NO_UNSUBSCRIBE_INTERVAL_MS } from './no-unsubscribe.bad';
import { SUBSCRIBE_IN_RENDER_INTERVAL_MS } from './subscribe-in-render.bad';
import {
  goodLiveRoomVariant,
  i09Variants,
  noUnsubscribeVariant,
  subscribeInRenderVariant,
} from './variants';

const CONTROLS = ['mount', 'strict', 'step'] as const;

beforeEach(() => {
  // Only the timers are faked: the bus and DemoLab start their work in
  // microtasks, which stay real.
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
    for (let turn = 0; turn < 10; turn += 1) {
      await Promise.resolve();
    }
  });
}

async function tick(ms: number): Promise<void> {
  await act(async () => {
    vi.advanceTimersByTime(ms);
  });
}

function renderDemo(Demo: (typeof i09Variants)[number]['Demo']) {
  return render(<DemoLab Demo={Demo} controls={[...CONTROLS]} />);
}

function aliveSubscriptions(): Resource[] {
  return labResources
    .getSnapshot()
    .resources.filter((resource) => resource.alive && resource.type === 'subscription');
}

function chooseRoom(room: string) {
  fireEvent.change(screen.getByLabelText('Room'), { target: { value: room } });
}

it('renders every i09 variant in DemoLab', async () => {
  for (const variant of i09Variants) {
    const view = renderDemo(variant.Demo);
    await flushMicrotasks();

    expect(screen.getByRole('heading', { level: 3 })).toBeDefined();

    view.unmount();
    await flushMicrotasks();
    // A Bad variant that subscribes in render keeps intervals alive; a test
    // never carries them into the next variant.
    vi.clearAllTimers();
  }
});

it('the Good variant keeps one subscription and one copy per message after two switches', async () => {
  renderDemo(goodLiveRoomVariant.Demo);
  await flushMicrotasks();

  expect(screen.getByText('Messages received: 0')).toBeDefined();
  expect(aliveSubscriptions()).toHaveLength(1);
  expect(aliveSubscriptions()[0]?.label).toBe('socket room the north wall');

  // One tick delivers exactly one message: one subscription, one copy.
  await tick(LIVE_ROOM_INTERVAL_MS);
  expect(screen.getByText('Messages received: 1')).toBeDefined();

  chooseRoom('the gatehouse');
  chooseRoom('the kitchens');
  await flushMicrotasks();

  // The cleanup ran before each new effect: still one socket, the new room's.
  expect(aliveSubscriptions()).toHaveLength(1);
  expect(aliveSubscriptions()[0]?.label).toBe('socket room the kitchens');

  await tick(LIVE_ROOM_INTERVAL_MS);
  expect(screen.getByText('Messages received: 2')).toBeDefined();

  const feed = within(screen.getByRole('list', { name: 'Live messages' }));
  expect(feed.getAllByRole('listitem')).toHaveLength(2);
});

it('the no-unsubscribe variant shows the extra subscriptions and duplicate messages', async () => {
  renderDemo(noUnsubscribeVariant.Demo);
  await flushMicrotasks();

  // StrictMode is off by default, so the count is the section's: one mount,
  // two switches, three subscriptions.
  expect(screen.getByText('Subscriptions started: 1')).toBeDefined();
  expect(aliveSubscriptions()).toHaveLength(1);

  chooseRoom('the gatehouse');
  chooseRoom('the kitchens');
  await flushMicrotasks();

  expect(screen.getByText('Subscriptions started: 3')).toBeDefined();
  expect(aliveSubscriptions()).toHaveLength(3);

  // Each open socket delivers its own copy of the room's message.
  await tick(NO_UNSUBSCRIBE_INTERVAL_MS);
  expect(screen.getByText('Messages received: 3')).toBeDefined();
  expect(
    within(screen.getByRole('list', { name: 'Leaked messages' })).getAllByRole('listitem'),
  ).toHaveLength(3);
});

it('the subscribe-in-render variant stops itself after 20 subscriptions', async () => {
  renderDemo(subscribeInRenderVariant.Demo);
  await flushMicrotasks();

  expect(screen.getByText(/^Subscriptions opened: \d+$/)).toBeDefined();

  // Every message renders again and opens more sockets; the module-level guard
  // stops the demo once the list reaches 20.
  for (let round = 0; round < 30; round += 1) {
    if (screen.queryByText('Stopped: subscribing in render') !== null) {
      break;
    }
    await tick(SUBSCRIBE_IN_RENDER_INTERVAL_MS);
  }

  expect(screen.getByText('Stopped: subscribing in render')).toBeDefined();
  expect(screen.getByText('Subscriptions opened: 20')).toBeDefined();
});
