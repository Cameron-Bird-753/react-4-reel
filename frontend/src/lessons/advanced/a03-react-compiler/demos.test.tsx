// Demo tests for lesson a03 (docs/architecture/lessons-m15-spec.md section a03
// Tests): the Good grid's row render counts stay unchanged when the filter is
// typed (the same behaviour as a02 Good), and the Bad card keeps showing the
// previous filter value because it reads a ref during render. Each demo runs in
// DemoLab, so the tests also prove the demos mount inside the lesson engine.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  a03Variants,
  goodGridVariant,
  rulesBreakVariant,
} from './variants';

const CONTROLS = ['mount'] as const;

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

function renderDemo(Demo: (typeof a03Variants)[number]['Demo']) {
  return render(<DemoLab Demo={Demo} controls={[...CONTROLS]} />);
}

function rowRenders(name: string): number {
  const text = screen.getByText(new RegExp(`^${name} renders: \\d+$`)).textContent ?? '';
  return Number(text.match(/\d+/)?.[0] ?? '0');
}

it('renders every a03 variant in DemoLab', async () => {
  for (const variant of a03Variants) {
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
  // The compiler-side panel is text beside the live grid.
  expect(screen.getByRole('heading', { name: 'What the compiler would do' })).toBeDefined();
});

it('the rules-break card shows the previous filter value (stale value)', async () => {
  renderDemo(rulesBreakVariant.Demo);

  const filter = await screen.findByRole('searchbox', { name: 'Filter widgets' });
  expect(screen.getAllByText('Card shows: no filter')).toHaveLength(3);

  // One update: state changes, the render reads the ref before the effect
  // writes the new filter into it, so the cards still show the old value.
  fireEvent.change(filter, { target: { value: 'queue' } });

  expect((filter as HTMLInputElement).value).toBe('queue');
  expect(screen.getAllByText('Card shows: no filter')).toHaveLength(3);
});
