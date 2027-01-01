// The demos of the Optimisation track (docs/architecture/visuals-spec.md
// section 3). Each test compares counts before and after the same action in a
// good and a bad variant. The demos are mounted without StrictMode, because
// StrictMode doubles the counts; the last test mounts all of them in DemoLab.
// The heavy work and the long list are mocked, so nothing waits or checks a
// time.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { lessons } from '..';
import { labValues } from '../../lab/values';
import { DemoLab } from '../../panels/DemoLab';
import { o01Variants } from './o01-measure-first/variants';
import { o02Variants } from './o02-callback-nothing/variants';
import { o03Variants } from './o03-callback-old-value/variants';
import { o04Variants } from './o04-memo-misses/variants';
import { o05Variants } from './o05-state-placement/variants';
import { o06Variants } from './o06-long-lists/variants';
import type { Variant } from '../../engine/types';

vi.mock('./slow-work', () => ({
  drawChart: () => [10, 20],
  timed: <T,>(work: () => T) => ({ value: work(), cost: '5 ms' }),
}));
vi.mock('./o06-long-lists/rows', () => ({
  ROW_HEIGHT: 10,
  SCREEN_HEIGHT: 40,
  ROWS: Array.from({ length: 60 }, (_, index) => ({ id: index + 1, text: `Event ${index + 1}` })),
}));

afterEach(async () => {
  cleanup();
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

function mount(variants: Variant[], id: string) {
  const variant = variants.find((candidate) => candidate.id === id);
  if (!variant) {
    throw new Error(`no variant ${id}`);
  }
  return render(<variant.Demo />);
}

// The number at the end of "<label>: 12", also inside a longer line.
function count(label: string): number {
  const text = screen.getByText(new RegExp(`${label}: \\d+`)).textContent ?? '';
  return Number(text.match(new RegExp(`${label}: (\\d+)`))?.[1]);
}

// How much `label` goes up while three letters are typed in `field`.
async function risesBy(label: string, field: string): Promise<number> {
  const user = userEvent.setup();
  const before = count(label);
  await user.type(screen.getByLabelText(field), 'abc');
  return count(label) - before;
}

describe('o01', () => {
  it.each([
    ['good', 0, 3],
    ['memo-the-cheap', 3, 0],
    ['guess-the-filter', 3, 3],
  ])('%s: three keys render the chart %i and the label %i times', async (id, chart, label) => {
    mount(o01Variants, id);
    const labelBefore = count('Label renders');
    expect(await risesBy('Chart renders', 'Filter widgets')).toBe(chart);
    expect(count('Label renders') - labelBefore).toBe(label);
  });
});

describe('o02', () => {
  it.each([
    ['good', 0],
    ['no-memo-child', 3],
    ['changing-deps', 3],
  ])('%s: three keys render the toolbar %i times', async (id, rises) => {
    mount(o02Variants, id);
    expect(await risesBy('Toolbar renders', 'Note')).toBe(rises);
  });
});

describe('o03', () => {
  it.each([
    ['good', 3],
    ['empty-deps', 1],
  ])('%s: three presses give %i alerts', async (id, alerts) => {
    const user = userEvent.setup();
    mount(o03Variants, id);
    for (let press = 0; press < 3; press += 1) {
      await user.click(screen.getByRole('button', { name: 'Add alert' }));
    }
    expect(count('Alerts')).toBe(alerts);
  });

  it('good sends the filter that is in the box', async () => {
    const user = userEvent.setup();
    mount(o03Variants, 'good');
    await user.type(screen.getByLabelText('Filter'), 'queue');
    await user.click(screen.getByRole('button', { name: 'Send filter' }));
    expect(screen.getByText('Sent: "queue"')).toBeDefined();
  });

  it('missing-dep sends an old filter until the listed value changes', async () => {
    const user = userEvent.setup();
    mount(o03Variants, 'missing-dep');
    await user.type(screen.getByLabelText('Filter'), 'queue');
    await user.click(screen.getByRole('button', { name: 'Send filter' }));
    expect(screen.getByText('Sent: " (0 alerts)"')).toBeDefined();

    await user.click(screen.getByRole('button', { name: 'Add alert' }));
    await user.click(screen.getByRole('button', { name: 'Send filter' }));
    expect(screen.getByText('Sent: "queue (1 alerts)"')).toBeDefined();
  });
});

describe('o04', () => {
  it.each([
    ['good', 0],
    ['object-dep', 3],
  ])('%s: three keys calculate %i times', async (id, rises) => {
    mount(o04Variants, id);
    expect(await risesBy('Calculations', 'Note')).toBe(rises);
  });

  it('good calculates once more when the order changes', async () => {
    mount(o04Variants, 'good');
    await userEvent.setup().click(screen.getByRole('button', { name: 'Sort by value' }));
    expect(count('Calculations')).toBe(2);
    expect(within(screen.getByRole('list')).getAllByRole('listitem')[0].textContent).toBe('Requests: 128');
  });

  it('memo-with-effect writes before a press and skips an equal save', async () => {
    const user = userEvent.setup();
    mount(o04Variants, 'memo-with-effect');
    expect([count('Save pressed'), count('Saves written')]).toEqual([0, 1]);

    await user.click(screen.getByRole('button', { name: 'Save' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect([count('Save pressed'), count('Saves written')]).toEqual([2, 1]);

    await user.selectOptions(screen.getByRole('combobox'), 'high');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect([count('Save pressed'), count('Saves written')]).toEqual([3, 2]);
  });
});

describe('o05', () => {
  it.each([
    ['good', 0],
    ['state-too-high', 3],
    ['memo-children', 3],
  ])('%s: three keys render the chart %i times', async (id, rises) => {
    mount(o05Variants, id);
    expect(await risesBy('Chart renders', 'Note')).toBe(rises);
    expect(screen.getByText('Your note has 3 characters.')).toBeDefined();
  });
});

describe('o06', () => {
  it('good keeps few rows in the page and moves them while scrolling', () => {
    mount(o06Variants, 'good');
    expect(screen.getAllByRole('listitem')).toHaveLength(7);
    expect(screen.getByText('Event 1')).toBeDefined();

    const log = screen.getByRole('region', { name: 'Event log' });
    log.scrollTop = 300;
    fireEvent.scroll(log);
    expect(screen.queryByText('Event 1')).toBeNull();
    expect(screen.getByText('Event 31').getAttribute('aria-posinset')).toBe('31');
    expect(screen.getAllByRole('listitem')).toHaveLength(10);
  });

  it('all-rows makes every row again on each key', async () => {
    mount(o06Variants, 'all-rows');
    expect(screen.getAllByRole('listitem')).toHaveLength(60);
    expect(await risesBy('Rows made so far', 'Note')).toBe(180);
  });

  it('memo-rows skips rows on a key, and makes all of them on a new show', async () => {
    const user = userEvent.setup();
    mount(o06Variants, 'memo-rows');
    const first = screen.getAllByRole('listitem')[0];
    await user.type(screen.getByLabelText('Note'), 'abc');
    expect(first.textContent).toBe('Event 1 (rendered 1x)');

    await user.click(screen.getByRole('button', { name: 'Show again' }));
    expect(first.isConnected).toBe(false);
    expect(count('First renders of a row so far')).toBe(120);
  });
});

it('mounts every variant of the track in DemoLab', async () => {
  const track = lessons.filter((lesson) => lesson.track === 'optimisation');
  expect(track.map((lesson) => lesson.id)).toEqual(['o01', 'o02', 'o03', 'o04', 'o05', 'o06']);
  for (const variant of track.flatMap((lesson) => lesson.variants)) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount', 'strict']} />);
    expect(await screen.findByRole('heading', { name: /^Ops Dashboard: / })).toBeDefined();
    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});
