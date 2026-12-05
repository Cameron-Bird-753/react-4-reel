// Demo tests for lesson r02 (docs/architecture/lessons-m8-spec.md section r02
// Tests): the Good reading order shows the six labelled parts, and the Bad
// tangled component shows its three findings only after "Show findings".
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  goodReadingOrderVariant,
  r02Variants,
  tangledComponentVariant,
} from './variants';

const PART_LABELS = ['Props', 'State', 'Derived values', 'Effects', 'Handlers', 'JSX'];

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('renders every r02 variant in DemoLab', async () => {
  for (const variant of r02Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount']} />);

    expect(
      await screen.findByRole('heading', { name: /Read the (CartPanel|tangled CartPanel)/ }),
    ).toBeDefined();
    if (variant.kind === 'good') {
      expect(screen.getByRole('region', { name: 'Reading parts' })).toBeDefined();
    } else {
      expect(screen.getByRole('button', { name: 'Show findings' })).toBeDefined();
    }

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good reading order shows the six labelled parts in order', async () => {
  render(<DemoLab Demo={goodReadingOrderVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'Read the CartPanel top to bottom' });

  const parts = screen.getByRole('region', { name: 'Reading parts' });
  const headings = within(parts).getAllByRole('heading', { level: 3 });

  expect(headings.map((heading) => heading.textContent)).toEqual(PART_LABELS);
  expect(within(parts).getByText(/Could this be calculated\?/)).toBeDefined();
  expect(
    within(parts).getByText(/What does it sync with, and where is the cleanup\?/),
  ).toBeDefined();
  expect(within(parts).getByText(/What is shown when empty \/ loading \/ error\?/)).toBeDefined();
});

it('the Bad tangled component shows three findings after the button', async () => {
  render(<DemoLab Demo={tangledComponentVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'Read the tangled CartPanel' });

  expect(screen.queryByRole('heading', { name: 'Findings' })).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: 'Show findings' }));

  const findings = screen.getByRole('region', { name: 'Findings' });
  const findingHeadings = within(findings).getAllByRole('heading', { level: 4 });
  expect(findingHeadings).toHaveLength(3);
  expect(findingHeadings.map((heading) => heading.textContent)).toEqual([
    'Derived total is stored in state and synced by an effect',
    'The remove handler mutates the items prop',
    'The list hides an && whose left side is a number',
  ]);
});
