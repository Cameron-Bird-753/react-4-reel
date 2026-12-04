// Demo tests for lesson b04 (docs/architecture/lesson-spec.md section 5): with
// the fixed delays the answers arrive in a known order. The Good variant keeps
// the latest answer and logs the stale one as ignored; the Bad variant lets the
// last answer win, so a slow red answer overwrites the newer blue one. Tests
// use only the fixed delay options, never "Random".
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import { b04Variants, goodColorSearchVariant, lastResponseWinsVariant } from './variants';

const PICK_BUTTON = 'Pick red, then blue';

function chooseDelays(value = 'first-slower') {
  fireEvent.change(screen.getByLabelText('Delays'), { target: { value } });
}

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('renders every b04 variant in DemoLab', async () => {
  for (const variant of b04Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount']} />);

    expect(await screen.findByText('You picked: none yet')).toBeTruthy();
    expect(screen.getByLabelText('Delays')).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good variant keeps blue results and logs the slow red answer as ignored', async () => {
  render(<DemoLab Demo={goodColorSearchVariant.Demo} controls={['mount']} />);
  await screen.findByRole('button', { name: PICK_BUTTON });
  chooseDelays('first-slower');

  fireEvent.click(screen.getByRole('button', { name: PICK_BUTTON }));

  expect(
    await screen.findByText(
      /arrived red - ignored, not the latest/,
      {},
      { timeout: 3000 },
    ),
  ).toBeTruthy();
  expect(screen.getByText('Results for blue')).toBeDefined();
  expect(screen.getByText('Cobalt kite')).toBeDefined();
  expect(screen.queryByText('Crimson kite')).toBeNull();
});

it('the Bad variant shows red results under the blue pick when the first request is slower', async () => {
  render(<DemoLab Demo={lastResponseWinsVariant.Demo} controls={['mount']} />);
  await screen.findByRole('button', { name: PICK_BUTTON });
  chooseDelays('first-slower');

  fireEvent.click(screen.getByRole('button', { name: PICK_BUTTON }));

  expect(await screen.findByText(/arrived red$/, {}, { timeout: 3000 })).toBeTruthy();
  expect(screen.getByText('You picked: blue')).toBeDefined();
  expect(screen.getByText('Results for red')).toBeDefined();
  expect(screen.getByText('Crimson kite')).toBeDefined();
  expect(screen.queryByText('Cobalt kite')).toBeNull();
});

it('both variants show blue results when the second request is slower', async () => {
  for (const variant of [goodColorSearchVariant, lastResponseWinsVariant]) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount']} />);
    await screen.findByRole('button', { name: PICK_BUTTON });
    chooseDelays('second-slower');

    fireEvent.click(screen.getByRole('button', { name: PICK_BUTTON }));

    expect(
      await screen.findByText('Results for blue', {}, { timeout: 3000 }),
    ).toBeTruthy();
    expect(screen.getByText('Cobalt kite')).toBeDefined();
    expect(screen.queryByText('Crimson kite')).toBeNull();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});
