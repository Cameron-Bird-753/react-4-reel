// Demo tests for lesson b01 (docs/architecture/lesson-spec.md section 5): the
// Good variant shows the greeting after the click; the Bad variant keeps the
// old text and the click raises a TypeError. The test records the window error
// and calls preventDefault, so jsdom does not print the uncaught error.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import { b01Variants, goodGreetingVariant, typoInKeyVariant } from './variants';

const INITIAL_GREETING = 'No saved name yet. Click the button.';
const LOADED_GREETING = 'Hello, Team Lead! Welcome to the lesson.';

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('renders every b01 variant in DemoLab', async () => {
  for (const variant of b01Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount']} />);

    expect(await screen.findByText(INITIAL_GREETING)).toBeTruthy();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good variant shows the greeting after the click', async () => {
  render(<DemoLab Demo={goodGreetingVariant.Demo} controls={['mount']} />);
  await screen.findByText(INITIAL_GREETING);

  fireEvent.click(screen.getByRole('button', { name: 'Load saved name' }));

  expect(await screen.findByText(LOADED_GREETING)).toBeTruthy();
});

it('the Bad variant keeps the old text and the click raises a TypeError', async () => {
  const errors: ErrorEvent[] = [];
  function recordError(event: ErrorEvent) {
    errors.push(event);
    // Keep jsdom's default "Uncaught [TypeError ...]" line out of the output.
    event.preventDefault();
  }
  window.addEventListener('error', recordError);

  try {
    render(<DemoLab Demo={typoInKeyVariant.Demo} controls={['mount']} />);
    await screen.findByText(INITIAL_GREETING);

    fireEvent.click(screen.getByRole('button', { name: 'Load saved name' }));

    expect(screen.getByText(INITIAL_GREETING)).toBeTruthy();
    await waitFor(() => expect(errors).toHaveLength(1));
    expect(errors[0].error).toBeInstanceOf(TypeError);
    expect(errors[0].message).toContain('Cannot read properties of undefined');
  } finally {
    window.removeEventListener('error', recordError);
  }
});
