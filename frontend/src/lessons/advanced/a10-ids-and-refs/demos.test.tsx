// Demo tests for lesson a10 (docs/architecture/lessons-m16-spec.md section a10
// Tests): in the Good demo each label focuses its own input, and the parent
// resets the chart through the exposed handle instead of the chart's DOM; the
// hardcoded-ids variant's second label focuses the first input (the wrong
// result); the exposed-dom-node variant's hand-written heading is overwritten
// by the chart's next render. user-event is used for real label clicks.
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  a10Variants,
  exposedDomNodeVariant,
  goodFieldGroupVariant,
  hardcodedIdsVariant,
} from './variants';

const CONTROLS = ['mount', 'strict'] as const;

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('renders every a10 variant in DemoLab', async () => {
  for (const variant of a10Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={[...CONTROLS]} />);

    expect(await screen.findByRole('heading', { level: 3 })).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good fields have unique ids, each label focuses its own input, and the parent resets the chart through the handle', async () => {
  const user = userEvent.setup();
  render(<goodFieldGroupVariant.Demo />);

  const titleInput = screen.getByLabelText('Widget title');
  const ownerInput = screen.getByLabelText('Widget owner');
  // Both field copies are labelled, and their ids differ.
  expect(titleInput.id).not.toBe(ownerInput.id);
  expect(titleInput.id).not.toBe('');
  expect(ownerInput.id).not.toBe('');

  // Clicking a label focuses the input that label is attached to.
  await user.click(screen.getByText('Widget title'));
  expect(document.activeElement).toBe(titleInput);
  await user.click(screen.getByText('Widget owner'));
  expect(document.activeElement).toBe(ownerInput);

  expect(screen.getByRole('heading', { name: 'Requests: 4 points' })).toBeDefined();
  await user.click(screen.getByRole('button', { name: 'Add point' }));
  expect(screen.getByRole('heading', { name: 'Requests: 5 points' })).toBeDefined();

  // The parent calls the method the chart exposes, not its DOM node.
  await user.click(screen.getByRole('button', { name: 'Reset chart from the parent' }));
  expect(screen.getByRole('heading', { name: 'Requests: 4 points' })).toBeDefined();
  expect(screen.getByText('Parent reset calls: 1')).toBeDefined();
});

it('the hardcoded-ids demo focuses the first input when the second label is clicked', async () => {
  const user = userEvent.setup();
  render(<hardcodedIdsVariant.Demo />);

  const inputs = screen.getAllByRole('textbox');
  expect(inputs).toHaveLength(2);
  // The document keeps the first element per id, so both labels point at it.
  expect(inputs[0].id).toBe('name');
  expect(inputs[1].id).toBe('name');

  await user.click(screen.getAllByText('Name')[1]);

  // The wrong result: the second label focused the first input.
  expect(document.activeElement).toBe(inputs[0]);
  expect(document.activeElement).not.toBe(inputs[1]);
});

it('the exposed-dom-node demo shows React writing its own heading back', async () => {
  const user = userEvent.setup();
  render(<exposedDomNodeVariant.Demo />);

  expect(screen.getByRole('heading', { name: 'Chart: 4 points' })).toBeDefined();

  await user.click(screen.getByRole('button', { name: 'Reset chart from the parent' }));
  expect(screen.getByRole('heading', { name: 'Chart: reset by the parent' })).toBeDefined();
  expect(
    screen.getByText(/parent wrote "Chart: reset by the parent" into the chart heading/),
  ).toBeDefined();

  // The chart renders again; React writes the heading it owns over the edit.
  await user.click(screen.getByRole('button', { name: 'Add point' }));
  expect(screen.getByRole('heading', { name: 'Chart: 5 points' })).toBeDefined();
  expect(screen.queryByText('Chart: reset by the parent')).toBeNull();
});
