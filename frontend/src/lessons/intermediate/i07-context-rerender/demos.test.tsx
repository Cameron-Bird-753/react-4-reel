// Demo tests for lesson i07 (docs/architecture/lessons-m14-spec.md section i07
// Tests): the Good room list render count stays after typing five characters,
// and the new-value-object room list count grows by five or more. The
// one-big-context variant shows the same growth because the memoised value is
// still too broad.
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it } from 'vitest';
import {
  goodChatRoomsVariant,
  newValueObjectVariant,
  oneBigContextVariant,
} from './variants';

afterEach(cleanup);

// The count the room list shows for its own render calls.
function roomListRenders(): number {
  const text = screen.getByText(/^RoomList renders: \d+$/).textContent ?? '';
  return Number(text.match(/\d+/)?.[0] ?? '0');
}

it('the Good room list render count stays after typing five characters', async () => {
  const user = userEvent.setup();
  render(<goodChatRoomsVariant.Demo />);

  const before = roomListRenders();
  await user.type(screen.getByLabelText('Typing draft'), 'hello');

  // The typing preview did re-render: the draft context is doing its job.
  expect(await screen.findByText(/draft: hello/)).toBeDefined();
  expect(roomListRenders()).toBe(before);
});

it('the new-value-object room list count grows by five or more', async () => {
  const user = userEvent.setup();
  render(<newValueObjectVariant.Demo />);

  const before = roomListRenders();
  await user.type(screen.getByLabelText('Typing draft'), 'hello');

  expect(await screen.findByText(/draft: hello/)).toBeDefined();
  expect(roomListRenders() - before).toBeGreaterThanOrEqual(5);
});

it('the one-big-context room list count also grows while typing', async () => {
  const user = userEvent.setup();
  render(<oneBigContextVariant.Demo />);

  const before = roomListRenders();
  await user.type(screen.getByLabelText('Typing draft'), 'hello');

  expect(await screen.findByText(/draft: hello/)).toBeDefined();
  expect(roomListRenders() - before).toBeGreaterThanOrEqual(5);
});
