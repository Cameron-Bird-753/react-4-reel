// Demo tests for lesson r09 (docs/architecture/lessons-m11-spec.md section r09
// Tests): the Good viewer shows the "your first frame" part for each of the
// five error fixtures, and the Bad viewer shows the library-frame dead end
// beside the right frame.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import { ERROR_FIXTURES } from './fixtures';
import {
  goodErrorReaderVariant,
  r09Variants,
  readingTheWrongLineVariant,
} from './variants';

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('renders every r09 variant in DemoLab', async () => {
  for (const variant of r09Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount']} />);

    expect(
      await screen.findByRole('heading', {
        name:
          variant.kind === 'good'
            ? 'Read the error by its parts'
            : 'A stack read from the bottom',
      }),
    ).toBeDefined();
    expect(
      screen.getByRole('region', {
        name: variant.kind === 'good' ? 'Error fixtures' : 'The library-frame dead end',
      }),
    ).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good viewer shows the "your first frame" part for each error fixture', async () => {
  render(<DemoLab Demo={goodErrorReaderVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'Read the error by its parts' });

  const parts = screen.getByRole('region', { name: 'Error parts' });

  for (const fixture of ERROR_FIXTURES) {
    fireEvent.click(screen.getByRole('button', { name: fixture.title }));

    const frame = parts.querySelector('[data-part="first-frame"]');
    expect(frame?.textContent).toBe(fixture.firstFrame);
    expect(
      within(parts).getByText(fixture.message, { exact: true }),
    ).toBeDefined();
  }

  // The React fixture is the one with a component stack: it names the tree the
  // error came through, not just the throwing line.
  fireEvent.click(screen.getByRole('button', { name: 'A React render error' }));
  expect(parts.querySelector('[data-part="component-stack"]')?.textContent).toContain(
    'ProductList (Shop.tsx:41:11)',
  );
});

it('the Bad viewer shows the library-frame dead end beside the right frame', async () => {
  render(<DemoLab Demo={readingTheWrongLineVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'A stack read from the bottom' });

  const deadEnd = screen.getByRole('region', { name: 'The library-frame dead end' });

  expect(
    within(deadEnd).getByRole('heading', { name: 'The library-frame dead end' }),
  ).toBeDefined();
  expect(within(deadEnd).getAllByText(/react-dom\.(development|production)\.js/).length).toBeGreaterThan(0);
  expect(
    within(deadEnd).getByText(/ProductCard at Shop\.tsx:18:24/),
  ).toBeDefined();
  expect(
    within(deadEnd).getByRole('heading', { name: 'The minified React error, read as one last line' }),
  ).toBeDefined();
  expect(within(deadEnd).getByText(/react\.dev\/errors\/185/)).toBeDefined();
});
