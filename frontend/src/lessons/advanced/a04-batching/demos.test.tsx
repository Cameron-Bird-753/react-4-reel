// Demo tests for lesson a04 (docs/architecture/lessons-m15-spec.md section a04
// Tests): the Good feed renders once per click and once for the same updates in
// a timeout or a promise, the Bad "read the DOM before flush" click scrolls to
// the previous last row, and the Bad "flushSync everywhere" click renders three
// times. The render-count tests mount the demo directly, without DemoLab's
// StrictMode, because StrictMode runs every render twice in development; the
// first test mounts every variant in DemoLab, so the demos also prove they work
// inside the lesson engine.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  a04Variants,
  flushSyncEverywhereVariant,
  goodBatchedVariant,
  readDomBeforeFlushVariant,
} from './variants';

const CONTROLS = ['mount', 'strict', 'step'] as const;

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

function renderDemo(Demo: (typeof a04Variants)[number]['Demo']) {
  return render(<DemoLab Demo={Demo} controls={[...CONTROLS]} />);
}

// The render count is a plain line of text the learner can watch.
function renderCount(): number {
  const text = screen.getByText(/^Renders: \d+$/).textContent ?? '';
  return Number(text.match(/\d+/)?.[0] ?? '0');
}

it('renders every a04 variant in DemoLab', async () => {
  for (const variant of a04Variants) {
    const view = renderDemo(variant.Demo);
    await screen.findByRole('heading', { level: 3 });

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good feed renders once for the three updates of one click', () => {
  const GoodDemo = goodBatchedVariant.Demo;
  render(<GoodDemo />);

  const before = renderCount();
  fireEvent.click(screen.getByRole('button', { name: 'Run three updates in a click' }));

  expect(screen.getByText('Clicks: 1')).toBeDefined();
  expect(screen.getByText('Updates applied: 1')).toBeDefined();
  expect(screen.getByText('Last batch from: click handler')).toBeDefined();
  expect(renderCount()).toBe(before + 1);
});

it('the Good feed batches the same three updates in a timeout', async () => {
  const GoodDemo = goodBatchedVariant.Demo;
  render(<GoodDemo />);

  const before = renderCount();
  fireEvent.click(screen.getByRole('button', { name: 'Run three updates in a timeout' }));

  await waitFor(() => expect(screen.getByText('Last batch from: timeout')).toBeDefined());
  expect(renderCount()).toBe(before + 1);
});

it('the Good feed batches the same three updates in a promise', async () => {
  const GoodDemo = goodBatchedVariant.Demo;
  render(<GoodDemo />);

  const before = renderCount();
  fireEvent.click(screen.getByRole('button', { name: 'Run three updates in a promise' }));

  await waitFor(() => expect(screen.getByText('Last batch from: promise')).toBeDefined());
  expect(renderCount()).toBe(before + 1);
});

it('the read-dom-before-flush click scrolls to the old last row', () => {
  const BadDemo = readDomBeforeFlushVariant.Demo;
  render(<BadDemo />);

  fireEvent.click(screen.getByRole('button', { name: 'Add row and scroll' }));

  expect(screen.getByRole('status').textContent).toBe(
    'scrolled to row 9, newest is 10',
  );
  expect(screen.getAllByRole('listitem')).toHaveLength(10);
});

it('the flushSync-everywhere click renders three times', () => {
  const BadDemo = flushSyncEverywhereVariant.Demo;
  render(<BadDemo />);

  const before = renderCount();
  fireEvent.click(
    screen.getByRole('button', { name: 'Run three updates with flushSync' }),
  );

  expect(screen.getByText('Clicks: 1')).toBeDefined();
  expect(screen.getByText('Updates applied: 1')).toBeDefined();
  expect(screen.getByText('Stamps: 1')).toBeDefined();
  expect(renderCount()).toBe(before + 3);
});
