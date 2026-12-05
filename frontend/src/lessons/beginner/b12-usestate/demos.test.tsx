// Demo tests for lesson b12 (docs/architecture/lesson-spec.md section 5): the
// Good demo adds three with the updater form, grows the todo list with a new
// array, and keeps the email while the name changes. The Bad demos show the
// section's wrong results: "+3" adds one, the mutated list does not change, and
// the replaced profile loses its email.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  b12Variants,
  goodCounterVariant,
  mutateArrayVariant,
  plusThreeIsOneVariant,
  replaceLosesFieldsVariant,
} from './variants';

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('renders every b12 variant in DemoLab', async () => {
  for (const variant of b12Variants) {
    const view = render(
      <DemoLab Demo={variant.Demo} controls={['mount', 'strict', 'step']} />,
    );

    await waitFor(() =>
      expect(screen.getAllByRole('heading', { level: 3 }).length).toBeGreaterThan(0),
    );

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good demo adds three, grows the list and keeps the email', async () => {
  render(<DemoLab Demo={goodCounterVariant.Demo} controls={['mount', 'strict', 'step']} />);
  await screen.findByRole('heading', { name: 'Updates build on the last value' });

  fireEvent.click(screen.getByRole('button', { name: '+3' }));
  expect(screen.getByText('Count: 3')).toBeDefined();

  fireEvent.change(screen.getByRole('textbox', { name: 'New todo' }), {
    target: { value: 'Buy milk' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Add todo' }));
  expect(screen.getByText('Buy milk')).toBeDefined();

  fireEvent.change(screen.getByRole('textbox', { name: 'Name' }), {
    target: { value: 'Wren' },
  });
  expect((screen.getByRole('textbox', { name: 'Email' }) as HTMLInputElement).value).toBe(
    'scout@example.test',
  );
  expect(screen.getByText('Profile: Wren <scout@example.test>')).toBeDefined();
});

it('the plus-three-is-one variant adds only one', async () => {
  render(<DemoLab Demo={plusThreeIsOneVariant.Demo} controls={['mount', 'strict', 'step']} />);
  await screen.findByRole('heading', { name: '+3 adds only one' });

  fireEvent.click(screen.getByRole('button', { name: '+3' }));

  // All three calls read the same snapshot, so the count is 1, not 3.
  expect(screen.getByText('Count: 1')).toBeDefined();
});

it('the mutate-array variant leaves the list unchanged until another render', async () => {
  render(<DemoLab Demo={mutateArrayVariant.Demo} controls={['mount', 'strict', 'step']} />);
  await screen.findByRole('heading', { name: 'Mutate the array' });

  fireEvent.change(screen.getByRole('textbox', { name: 'New todo' }), {
    target: { value: 'Buy milk' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Add todo' }));

  // The same array was set again, so React bailed out and the list did not change.
  expect(screen.queryByText('Buy milk')).toBeNull();
  expect(screen.getByText('Water the plants')).toBeDefined();

  // The push did happen: an unrelated state change renders the mutated array.
  fireEvent.click(screen.getByRole('button', { name: 'Force a render' }));
  expect(screen.getByText('Buy milk')).toBeDefined();
});

it('the replace-loses-fields variant drops the email', async () => {
  render(<DemoLab Demo={replaceLosesFieldsVariant.Demo} controls={['mount', 'strict', 'step']} />);
  await screen.findByRole('heading', { name: 'Replace loses the other fields' });
  expect(screen.getByText('Email: scout@example.test')).toBeDefined();

  fireEvent.change(screen.getByRole('textbox', { name: 'Name' }), {
    target: { value: 'Wren' },
  });

  // The new object has only a name, so the email field is gone.
  expect(screen.getByText('Email: (missing)')).toBeDefined();
  expect(screen.getByText('Profile: Wren <>')).toBeDefined();
});
