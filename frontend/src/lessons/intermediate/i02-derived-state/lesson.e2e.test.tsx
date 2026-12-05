// End-to-end test for lesson i02 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m13-spec.md section
// i02): the lesson page shows the title, the three variants, the summary box and
// the seven sections; with the sync-with-effect variant the page shows the
// section's "E2E wrong result", a stale-total counter above zero after a change;
// the Field Guide search finds the new effect-for-a-calculation entry.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { App } from '../../../app/App';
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
});

afterEach(async () => {
  cleanup();
  // A lesson page mounts DemoLab; wait for its teardown microtask before the
  // next test starts a new session.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('shows the title, three variants, the summary box and the seven sections at #/lesson/i02', async () => {
  render(<App />);
  goTo('#/lesson/i02');

  expect(
    screen.getByRole('heading', { level: 1, name: 'Derived state' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(3);
  expect(screen.getByRole('radio', { name: 'Good: computed during render' })).toHaveProperty(
    'checked',
    true,
  );
  expect(screen.getByRole('radio', { name: 'Bad: total synced by an effect' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: effect chain' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(screen.getByText(/worked out from the cart during render/)).toBeDefined();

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

  // The Good demo mounts in a microtask and shows its cart totals.
  expect(await screen.findByRole('heading', { name: 'Cart totals' })).toBeDefined();
  expect(screen.getByText('Subtotal: $12')).toBeDefined();
});

it('the sync-with-effect variant shows the stale-total counter above 0 (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/i02');
  await screen.findByRole('heading', { name: 'Cart totals' });

  const firstRoot = demoRoot();
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: total synced by an effect' }));

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();
  expect(await within(root).findByText('Total (state copy): $12')).toBeDefined();
  expect(within(root).getByText('Old total was on screen: 0 times')).toBeDefined();

  fireEvent.click(within(root).getByRole('button', { name: 'Add teapot' }));

  // The effect copies the new total in a second render; the first commit was
  // counted as an old total that reached the screen.
  expect(await within(root).findByText('Total (state copy): $40')).toBeDefined();
  const counter = within(root).getByText(/^Old total was on screen: \d+ times$/).textContent ?? '';
  expect(Number(counter.match(/\d+/)?.[0] ?? '0')).toBeGreaterThan(0);
});

it('shows the effect-chain variant in the lesson page', async () => {
  render(<App />);
  goTo('#/lesson/i02');
  await screen.findByRole('heading', { name: 'Cart totals' });

  const firstRoot = demoRoot();
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: effect chain' }));

  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();
  expect(await within(root).findByRole('heading', { name: 'Effect chain' })).toBeDefined();
  expect(within(root).getByText('Label (effect 3): chain of 1')).toBeDefined();
});

it('finds "Effect used for a calculation or an event" by search on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'Effect used for a calculation or an event' },
  });

  const link = screen.getByRole('link', { name: 'Effect used for a calculation or an event' });
  expect(link.getAttribute('href')).toBe('#/field-guide/effect-for-a-calculation');
});
