// Demo tests for lesson i01 (docs/architecture/lessons-m13-spec.md section i01
// Tests): the Good list follows the filter and keeps the selection in step, the
// copied-into-child-state list ignores a new filter, and the two-selections
// variant shows two different selected names after a filter change.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  copiedIntoChildStateVariant,
  goodFilterAndListVariant,
  i01Variants,
  twoSelectionsVariant,
} from './variants';

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

function chooseFilter(value: string) {
  fireEvent.change(screen.getByRole('combobox', { name: 'Filter' }), { target: { value } });
}

it('renders every i01 variant in DemoLab', async () => {
  for (const variant of i01Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount']} />);

    expect(await screen.findByRole('heading', { name: 'Shop' })).toBeDefined();
    expect(screen.getByRole('combobox', { name: 'Filter' })).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good list follows the filter and keeps the selection in step', async () => {
  render(<DemoLab Demo={goodFilterAndListVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'Shop' });

  expect(screen.getByRole('button', { name: 'Mug' })).toBeDefined();
  expect(screen.getByText('Mug (kitchen)')).toBeDefined();

  fireEvent.click(screen.getByRole('button', { name: 'Teapot' }));
  expect(screen.getByText('Teapot (kitchen)')).toBeDefined();

  chooseFilter('garden');

  expect(screen.queryByRole('button', { name: 'Mug' })).toBeNull();
  expect(screen.getByRole('button', { name: 'Trowel' })).toBeDefined();
  expect(screen.getByRole('button', { name: 'Gloves' })).toBeDefined();
  // The filter change moved the selection to the first visible product, and the
  // detail pane reads the same value.
  expect(screen.getByText('Trowel (garden)')).toBeDefined();
  expect(screen.getByRole('button', { name: 'Trowel' }).getAttribute('aria-pressed')).toBe('true');
});

it('the copied-into-child-state list ignores the new filter', async () => {
  render(<DemoLab Demo={copiedIntoChildStateVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'Shop' });

  expect(screen.getByText('Page filter: all')).toBeDefined();
  expect(screen.getByText('List filter: all')).toBeDefined();
  const products = screen.getByRole('region', { name: 'Products' });
  expect(within(products).getAllByRole('button')).toHaveLength(4);

  chooseFilter('garden');

  expect(screen.getByText('Page filter: garden')).toBeDefined();
  // The list kept the filter it copied when it mounted.
  expect(screen.getByText('List filter: all')).toBeDefined();
  expect(within(products).getAllByRole('button')).toHaveLength(4);
  expect(within(products).getByRole('button', { name: 'Mug' })).toBeDefined();
  expect(within(products).queryByRole('button', { name: 'Trowel' })).not.toBeNull();
});

it('the selection-in-two-places variant shows two different selected names', async () => {
  render(<DemoLab Demo={twoSelectionsVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'Shop' });

  expect(screen.getByText('List selection: Mug')).toBeDefined();
  expect(screen.getByText('Detail selection: Mug')).toBeDefined();

  chooseFilter('garden');

  expect(await screen.findByText('List selection: Trowel')).toBeDefined();
  expect(screen.getByText('Detail selection: Mug')).toBeDefined();
  expect(screen.getByText('List selection: Trowel').textContent).not.toBe(
    screen.getByText('Detail selection: Mug').textContent,
  );
});
