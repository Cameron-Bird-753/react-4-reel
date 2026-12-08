// Demo tests for lesson b05 (docs/architecture/lesson-spec.md section 5): the
// Good counter paints its one count in both places, the Bad counter lets the
// badge and the big number drift apart, and the delegation log names the button
// that was clicked. The demos mutate the DOM directly, so there is no state to
// await beyond the DemoLab session starting.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { resetUiPrefs } from '../../../app/uiPrefs';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import { b05Variants, goodVanillaCounterVariant, twoPlacesDriftVariant } from './variants';

function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }));
}

function bigNumber(): HTMLElement {
  return screen.getByLabelText('Big number');
}

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  // No global test setup: this file renders DemoLabs and reads the StrictMode
  // default, so reset the store and storage here.
  resetUiPrefs();
  window.localStorage.clear();
});

it('renders every b05 variant in DemoLab', async () => {
  for (const variant of b05Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount', 'strict']} />);

    expect(await screen.findByText('Count: 0')).toBeTruthy();
    // StrictMode is off by default and its button is shown in every demo.
    expect(screen.getByRole('button', { name: 'StrictMode off' })).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good counter shows 1 in both places after +1, +1, -1', async () => {
  render(<DemoLab Demo={goodVanillaCounterVariant.Demo} controls={['mount', 'strict']} />);
  await screen.findByText('Count: 0');

  click('+1');
  click('+1');
  click('-1');

  expect(screen.getByText('Count: 1')).toBeDefined();
  expect(bigNumber().textContent).toBe('1');
});

it('the Bad counter drifts: the badge says 2 while the big number says 1', async () => {
  render(<DemoLab Demo={twoPlacesDriftVariant.Demo} controls={['mount', 'strict']} />);
  await screen.findByText('Count: 0');

  click('+1');
  click('+1');
  click('-1');

  expect(screen.getByText('Count: 2')).toBeDefined();
  expect(bigNumber().textContent).toBe('1');
});

it('the delegation log names the clicked button and the list it bubbled to', async () => {
  render(<DemoLab Demo={goodVanillaCounterVariant.Demo} controls={['mount', 'strict']} />);
  await screen.findByText('Count: 0');

  const log = screen.getByText(/Click a label to see the event travel/);
  click('Jam');

  expect(log.textContent).toContain('Clicked Jam');
  expect(log.textContent).toContain('target BUTTON');
  expect(log.textContent).toContain('currentTarget UL');
});
