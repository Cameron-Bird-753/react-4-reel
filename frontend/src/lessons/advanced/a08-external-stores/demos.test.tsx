// Demo tests for lesson a08 (docs/architecture/lessons-m16-spec.md section a08
// Tests): the Good store keeps both widgets on the same value in every commit;
// the effect-copy variant shows a mismatch in at least one commit during the
// fixed burst; the new-object snapshot variant prints React's warning and the
// demo guard stops the loop. Rendering that last variant makes React log its
// "getSnapshot should be cached" error, so those renders silence console.error
// and restore it afterwards. The commit log keeps earlier lines, so a mismatch
// that lasts a few milliseconds is still there when the test looks.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  a08Variants,
  effectCopyVariant,
  goodMetricsVariant,
  snapshotNewObjectVariant,
} from './variants';

const CONTROLS = ['mount', 'strict'] as const;

afterEach(async () => {
  cleanup();
  vi.restoreAllMocks();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

function renderDemo(Demo: (typeof a08Variants)[number]['Demo']) {
  return render(<DemoLab Demo={Demo} controls={[...CONTROLS]} />);
}

function sendBurst() {
  fireEvent.click(screen.getByRole('button', { name: 'Send a burst of metric updates' }));
}

// React writes the "getSnapshot should be cached" error to the Console, which
// is the expected output of the new-object variant.
function silenceSnapshotWarning() {
  return vi.spyOn(console, 'error').mockImplementation(() => undefined);
}

it('renders every a08 variant in DemoLab', async () => {
  const consoleError = silenceSnapshotWarning();

  for (const variant of a08Variants) {
    const view = renderDemo(variant.Demo);
    await screen.findByRole('heading', { level: 3 });

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }

  consoleError.mockRestore();
});

it('the Good demo keeps both widgets on the same value in every commit', async () => {
  const GoodDemo = goodMetricsVariant.Demo;
  render(<GoodDemo />);

  sendBurst();

  const log = await screen.findByRole('list', { name: 'Commit log' });
  await waitFor(() => {
    expect(within(log).getAllByRole('listitem').length).toBeGreaterThan(1);
  });

  // Every line of the log is one commit: no line may show two numbers.
  expect(within(log).queryByText(/two widgets disagree/)).toBeNull();
  expect(screen.getByTestId('commit-values').getAttribute('data-mismatch')).toBe(
    'false',
  );
});

it('the effect-copy demo shows a mismatch in at least one commit during a burst', async () => {
  const BadDemo = effectCopyVariant.Demo;
  render(<BadDemo />);

  sendBurst();

  const log = await screen.findByRole('list', { name: 'Commit log' });
  await waitFor(() => {
    expect(within(log).getAllByText(/two widgets disagree/).length).toBeGreaterThan(0);
  });

  // The wrong result: a committed UI showed a new number next to an old one.
  const mismatched = within(log)
    .getAllByRole('listitem')
    .filter((item) => item.textContent?.includes('two widgets disagree'));
  expect(mismatched.length).toBeGreaterThan(0);
});

it('the new-object snapshot demo shows the guard message and stops', async () => {
  const consoleError = silenceSnapshotWarning();
  const BadDemo = snapshotNewObjectVariant.Demo;
  render(<BadDemo />);

  const alert = await screen.findByRole('alert');
  expect(alert.textContent).toContain('Stopped after 50 snapshot checks');

  consoleError.mockRestore();
});
