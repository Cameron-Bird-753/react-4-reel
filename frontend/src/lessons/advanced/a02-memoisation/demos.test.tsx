// Demo tests for lesson a02 (docs/architecture/lessons-m15-spec.md section a02
// Tests): the Good grid's row render counts stay unchanged when the filter is
// typed, the Bad "memo new props" rows keep counting renders, and the Bad
// "memo everything" variant shows a stale count and a stale filter label.
// Each demo runs in DemoLab, so the tests also prove the demos mount inside the
// lesson engine.
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  a02Variants,
  goodGridVariant,
  memoEverythingVariant,
  memoNewPropsVariant,
} from './variants';

const CONTROLS = ['mount', 'strict'] as const;

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

function renderDemo(Demo: (typeof a02Variants)[number]['Demo']) {
  return render(<DemoLab Demo={Demo} controls={[...CONTROLS]} />);
}

function rowRenders(name: string): number {
  const text = screen.getByText(new RegExp(`^${name} renders: \\d+$`)).textContent ?? '';
  return Number(text.match(/\d+/)?.[0] ?? '0');
}

it('renders every a02 variant in DemoLab', async () => {
  for (const variant of a02Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={[...CONTROLS]} />);
    await screen.findByRole('searchbox', { name: 'Filter widgets' });

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good grid row render count stays when the filter changes', async () => {
  const user = userEvent.setup();
  renderDemo(goodGridVariant.Demo);

  const filter = await screen.findByRole('searchbox', { name: 'Filter widgets' });
  const before = rowRenders('Queue');

  await user.type(filter, 'queue');

  expect(await screen.findByText('Showing 1 of 8 widgets.')).toBeDefined();
  // The grid and its header did re-render; the memoised row did not.
  expect((filter as HTMLInputElement).value).toBe('queue');
  expect(rowRenders('Queue')).toBe(before);
});

it('the memo-new-props rows keep counting renders while the filter is typed', async () => {
  const user = userEvent.setup();
  renderDemo(memoNewPropsVariant.Demo);

  const filter = await screen.findByRole('searchbox', { name: 'Filter widgets' });
  const before = rowRenders('Queue');

  await user.type(filter, 'queue');

  expect(await screen.findByText('Showing 1 of 8 widgets.')).toBeDefined();
  // A new style object and handler on every render defeat memo, so the row
  // renders once per keystroke.
  expect(rowRenders('Queue') - before).toBeGreaterThanOrEqual(5);
});

it('the memo-everything variant shows the stale count and label', async () => {
  const user = userEvent.setup();
  renderDemo(memoEverythingVariant.Demo);

  const filter = await screen.findByRole('searchbox', { name: 'Filter widgets' });
  expect(screen.getByText('Showing 8 of 8 widgets.')).toBeDefined();

  await user.type(filter, 'queue');

  // The input is controlled by state, so it shows the text; the memoised value
  // beside it was never recalculated because the dependency array is empty.
  expect((filter as HTMLInputElement).value).toBe('queue');
  expect(screen.getByText('Showing 8 of 8 widgets.')).toBeDefined();
  expect(screen.getByText('Current filter: no filter.')).toBeDefined();
});
