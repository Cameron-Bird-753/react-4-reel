// Demo tests for lesson b07 (docs/architecture/lesson-spec.md section 5): the
// Good component used twice keeps two independent counts; the empty cup list
// prints a stray 0; calling a component as a function changes the parent's hook
// count and the demo's error boundary shows the message without crashing the
// page. React logs a caught render error to the Console, so the test silences
// console.error and restores it afterwards.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  b07Variants,
  calledAsFunctionVariant,
  goodReactCounterVariant,
  zeroOnScreenVariant,
} from './variants';

beforeEach(() => {
  // React 19 reports a render error caught by a boundary with console.error;
  // the demo shows its own box, so keep the test output quiet.
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  vi.restoreAllMocks();
});

it('renders every b07 variant in DemoLab', async () => {
  for (const variant of b07Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount', 'strict']} />);

    await waitFor(() =>
      expect(screen.getAllByRole('heading', { level: 3 }).length).toBeGreaterThan(0),
    );

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good counters keep two independent numbers', async () => {
  render(<DemoLab Demo={goodReactCounterVariant.Demo} controls={['mount', 'strict']} />);
  await screen.findByRole('heading', { name: 'Two counters, one component' });

  fireEvent.click(screen.getByRole('button', { name: 'Add one to Cups' }));
  fireEvent.click(screen.getByRole('button', { name: 'Add one to Cups' }));
  fireEvent.click(screen.getByRole('button', { name: 'Add one to Mugs' }));

  expect(screen.getByText('Cups: 2')).toBeDefined();
  expect(screen.getByText('Mugs: 1')).toBeDefined();

  // The Element view names the element's type, its props and its key.
  const elementView = screen.getByLabelText('Element view');
  expect(elementView.textContent).toContain('type:          Counter');
  expect(elementView.textContent).toContain('props:         {"label":"Cups"}');
  expect(elementView.textContent).toContain('key:           null');
});

it('the empty cup list prints the stray 0 and fills again', async () => {
  render(<DemoLab Demo={zeroOnScreenVariant.Demo} controls={['mount', 'strict']} />);
  await screen.findByRole('heading', { name: 'Your cup list' });

  // The bug on screen: a bare number 0 where the list should be.
  expect(screen.getByText('0')).toBeDefined();

  fireEvent.click(screen.getByRole('button', { name: 'Add two cups' }));

  expect(await screen.findByText('Studio cup')).toBeTruthy();
  expect(screen.getByText('Travel cup')).toBeDefined();
  expect(screen.queryByText('0')).toBeNull();
});

it('calling the counter as a function shows the boundary message after the toggle', async () => {
  render(<DemoLab Demo={calledAsFunctionVariant.Demo} controls={['mount', 'strict']} />);
  await screen.findByRole('heading', { name: 'A counter called like a function' });

  fireEvent.click(screen.getByRole('button', { name: 'Show counter' }));

  const box = await screen.findByRole('alert');
  expect(box.textContent).toContain('Error boundary');
  expect(box.textContent).toMatch(/Rendered (more|fewer) hooks/);
  // The page is still up: the demo root and its heading are still there.
  expect(screen.getByRole('heading', { name: 'A counter called like a function' })).toBeDefined();
});
