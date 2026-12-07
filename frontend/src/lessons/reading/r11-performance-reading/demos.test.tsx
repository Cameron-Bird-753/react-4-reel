// Demo tests for lesson r11 (docs/architecture/lessons-m11-spec.md section r11
// Tests): the Good cost reader's estimate matches its live counter, and the Bad
// viewer reveals the four hidden costs with counters that climb on a keystroke.
// The exact render-count tests mount the demo directly, without DemoLab's
// StrictMode, because StrictMode runs every render twice in development; the
// first test mounts every variant in DemoLab, so the demos also prove they work
// inside the lesson engine.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  goodCostReaderVariant,
  hiddenCostsVariant,
  r11Variants,
} from './variants';

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

// Each live counter is a line of text: "<label>: <number> ...".
function counterValue(label: string): number {
  const text = screen.getByText(new RegExp(`^${label}: \\d+`)).textContent ?? '';
  return Number(text.match(/\d+/)?.[0] ?? '0');
}

it('renders every r11 variant in DemoLab', async () => {
  for (const variant of r11Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount']} />);

    expect(
      await screen.findByRole('heading', {
        name: variant.kind === 'good' ? 'The cost reader' : 'The four hidden costs',
      }),
    ).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good worksheet lists the five cost sources', () => {
  const GoodDemo = goodCostReaderVariant.Demo;
  render(<GoodDemo />);

  const worksheet = screen.getByRole('region', { name: 'Where the cost comes from' });
  expect(within(worksheet).getAllByRole('listitem')).toHaveLength(5);
  for (const title of [
    'List size',
    'Work in render',
    'Props identity',
    'Context value',
    'Effects that set state',
  ]) {
    expect(within(worksheet).getByRole('heading', { level: 4, name: title })).toBeDefined();
  }
});

it('the Good estimate of one render per keystroke matches the live counter', () => {
  const GoodDemo = goodCostReaderVariant.Demo;
  render(<GoodDemo />);

  fireEvent.change(screen.getByRole('searchbox', { name: 'Filter notes' }), {
    target: { value: 'gate' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Check against the counter' }));

  expect(
    screen.getByText(
      'It matches: the counter measured 1 render per keystroke, the same as your estimate.',
    ),
  ).toBeDefined();
});

it('the Bad viewer reveals the four hidden costs', () => {
  const BadDemo = hiddenCostsVariant.Demo;
  render(<BadDemo />);

  expect(screen.queryByRole('region', { name: 'Hidden costs' })).toBeNull();
  fireEvent.click(
    screen.getByRole('button', { name: 'Reveal the four hidden costs' }),
  );

  const costs = screen.getByRole('region', { name: 'Hidden costs' });
  expect(within(costs).getAllByRole('listitem')).toHaveLength(4);
  for (const title of [
    'Sorting in render on each keystroke',
    'A new context value object',
    'An inline object prop to a memo child',
    'An effect chain that sets state',
  ]) {
    expect(within(costs).getByRole('heading', { level: 4, name: title })).toBeDefined();
  }
});

it('the Bad context badge renders again only because the context value is new', () => {
  const BadDemo = hiddenCostsVariant.Demo;
  render(<BadDemo />);

  const input = screen.getByRole('searchbox', { name: 'Filter notes' });
  const before = counterValue('Context badge renders');

  // The reveal click re-renders the board without changing the text. The badge
  // is memoised with a stable counter prop, so the test observes that a new
  // context value still reaches it. The other half - that a stable value would
  // let memo skip the badge - is argued from memo's prop comparison, not
  // observed: the demo has only the buggy provider, no stable-value twin.
  fireEvent.click(
    screen.getByRole('button', { name: 'Reveal the four hidden costs' }),
  );

  expect(input).toHaveProperty('value', '');
  expect(counterValue('Context badge renders')).toBeGreaterThan(before);
});

it('the Bad live counters climb when a keystroke is typed', async () => {
  const BadDemo = hiddenCostsVariant.Demo;
  render(<BadDemo />);

  const before = {
    board: counterValue('Board renders'),
    sorted: counterValue('Sorted board renders'),
    context: counterValue('Context badge renders'),
    memo: counterValue('Memo row renders'),
  };

  fireEvent.change(screen.getByRole('searchbox', { name: 'Filter notes' }), {
    target: { value: 'gate' },
  });

  expect(await screen.findByText('Summary: gate notes')).toBeDefined();
  expect(counterValue('Board renders')).toBeGreaterThan(before.board);
  expect(counterValue('Sorted board renders')).toBeGreaterThan(before.sorted);
  expect(counterValue('Context badge renders')).toBeGreaterThan(before.context);
  expect(counterValue('Memo row renders')).toBeGreaterThan(before.memo);
});
