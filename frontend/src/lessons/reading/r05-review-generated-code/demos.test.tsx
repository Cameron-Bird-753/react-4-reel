// Demo tests for lesson r05 (docs/architecture/lessons-m8-spec.md section r05
// Tests): the Good checklist passes every item with a reason, and the Bad
// plausible-but-wrong checklist shows its five findings only after "Run
// review", each finding linking its Field Guide entry.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import { goodReviewChecklistVariant, plausibleButWrongVariant, r05Variants } from './variants';

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('renders every r05 variant in DemoLab', async () => {
  for (const variant of r05Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount']} />);

    expect(
      await screen.findByRole('heading', {
        name:
          variant.kind === 'good'
            ? 'Review the generated SearchPanel'
            : 'Review a plausible SearchPanel',
      }),
    ).toBeDefined();
    expect(screen.getByRole('region', { name: 'Generated code' })).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good checklist passes every item with a one-line reason', async () => {
  render(<DemoLab Demo={goodReviewChecklistVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'Review the generated SearchPanel' });

  const checklist = screen.getByRole('region', { name: 'Review checklist' });
  const items = within(checklist).getAllByRole('heading', { level: 4 });
  expect(items.map((item) => item.textContent)).toEqual([
    'State and ownership',
    'Effects and cleanup',
    'Async and data',
    'Lists and keys',
    'Accessibility',
    'TypeScript',
    'Security',
  ]);

  // Every row says Pass and carries its own reason, not just a tick.
  const passes = within(checklist).getAllByText(/^Pass:/);
  expect(passes).toHaveLength(7);
  expect(within(checklist).getByText(/SearchPanel owns the query and the results/)).toBeDefined();
  expect(within(checklist).getByText(/The cleanup sets ignore and aborts the request/)).toBeDefined();
  expect(within(checklist).getByText(/Each row uses product\.id/)).toBeDefined();
  expect(within(checklist).getByText(/Add to cart is a real button/)).toBeDefined();
  expect(within(checklist).getByText(/there is no as or any/)).toBeDefined();
  expect(within(checklist).getByText(/no data becomes HTML or a URL/)).toBeDefined();
});

it('the Bad checklist shows five findings with Field Guide links after "Run review"', async () => {
  render(<DemoLab Demo={plausibleButWrongVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'Review a plausible SearchPanel' });

  expect(screen.queryByRole('region', { name: 'Findings' })).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: 'Run review' }));

  const findings = screen.getByRole('region', { name: 'Findings' });
  const titles = within(findings).getAllByRole('heading', { level: 4 });
  expect(titles).toHaveLength(5);
  expect(titles.map((title) => title.textContent)).toEqual([
    'The search effect never stops its request',
    'Old, failed and cleared searches are not handled',
    'The result rows use the array index as the key',
    'Add to cart is a div with onClick',
    'The API data is asserted with as Product[]',
  ]);

  const links = within(findings).getAllByRole('link');
  expect(links.map((link) => link.getAttribute('href'))).toEqual([
    '#/field-guide/late-update-after-unmount',
    '#/field-guide/old-results-appear',
    '#/field-guide/typed-text-jumps-row',
    '#/field-guide/cant-reach-with-tab',
    '#/field-guide/ts-happy-app-crashes',
  ]);
});
