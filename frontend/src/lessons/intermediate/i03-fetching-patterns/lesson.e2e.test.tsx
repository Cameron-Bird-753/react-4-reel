// End-to-end test for lesson i03 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m13-spec.md section
// i03): the lesson page shows the title, the three variants, the summary box and
// the seven sections; with the fetch-per-component variant the page shows the
// section's "E2E wrong result", a "Requests" line at 3.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { App } from '../../../app/App';
import { DEFAULT_NETWORK_DELAY_MS, labSettings } from '../../../lab/settings';
import { labValues } from '../../../lab/values';

// Goes through the hash router without jsdom's own asynchronous hashchange.
function goTo(hash: string) {
  act(() => {
    window.history.pushState(null, '', hash);
    window.dispatchEvent(new Event('hashchange'));
  });
}

function demoRoot(): HTMLElement {
  return document.querySelector('.demo-root') as HTMLElement;
}

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '#/');
  // The demos add fixed extra delays; remove the slider's default wait.
  labSettings.set({ networkDelayMs: 0 });
});

afterEach(async () => {
  cleanup();
  // A lesson page mounts DemoLab; wait for its teardown microtask before the
  // next test starts a new session.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  labSettings.set({ networkDelayMs: DEFAULT_NETWORK_DELAY_MS });
});

it('shows the title, three variants, the summary box and the seven sections at #/lesson/i03', async () => {
  render(<App />);
  goTo('#/lesson/i03');

  expect(
    screen.getByRole('heading', { level: 1, name: 'Data fetching patterns' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(3);
  expect(screen.getByRole('radio', { name: 'Good: shared cache and retry' })).toHaveProperty(
    'checked',
    true,
  );
  expect(screen.getByRole('radio', { name: 'Bad: one request per component' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: no retry, no error state' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(screen.getByText(/Three parts of the page read one cached catalogue page/)).toBeDefined();

  for (const section of [
    'Plain',
    'Technical',
    'What breaks & why',
    'How to spot it',
    'React 18 vs 19',
    'Code review',
    'Want to know more?',
  ]) {
    expect(screen.getByRole('heading', { level: 2, name: section })).toBeDefined();
  }

  // The Good demo mounts in a microtask and shows its cached catalogue.
  expect(await screen.findByRole('heading', { name: 'Shop catalogue' })).toBeDefined();
  expect(await screen.findByText('Trowel ($9)', {}, { timeout: 3000 })).toBeDefined();
  expect(screen.getByText('Requests: 1')).toBeDefined();
});

it('the fetch-per-component variant shows "Requests: 3" (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/i03');
  await screen.findByRole('heading', { name: 'Shop catalogue' });

  const firstRoot = demoRoot();
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: one request per component' }));

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();

  expect(
    await within(root).findByText('Requests: 3', {}, { timeout: 3000 }),
  ).toBeDefined();
  // Three parts of the page each fetch the same catalogue.
  expect(within(root).getByText('Loading products…')).toBeDefined();
  expect(within(root).getByText('Loading featured products…')).toBeDefined();
  expect(within(root).getByText('Loading the summary…')).toBeDefined();
});

it('shows the no-retry variant in the lesson page', async () => {
  render(<App />);
  goTo('#/lesson/i03');
  await screen.findByRole('heading', { name: 'Shop catalogue' });

  const firstRoot = demoRoot();
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: no retry, no error state' }));

  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();

  expect(
    await within(root).findByRole('heading', {
      name: 'Shop catalogue (no retry, no error)',
    }),
  ).toBeDefined();
  expect(await within(root).findByText('Requests: 1')).toBeDefined();
  expect(within(root).getByText('The catalogue is empty.')).toBeDefined();
});
