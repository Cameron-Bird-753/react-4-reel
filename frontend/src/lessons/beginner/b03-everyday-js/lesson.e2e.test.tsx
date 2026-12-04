// End-to-end test for lesson b03 through the app shell
// (docs/architecture/lesson-spec.md section 1): the lesson page shows the
// title, the two variants and the seven sections; the stale-closure Bad variant
// prints the old price after "Raise price, then print"; the Field Guide search
// finds the matching entry.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { App } from '../../../app/App';
import { labValues } from '../../../lab/values';

const START_PRINT = 'Click "Raise price, then print" to print a label.';

// Goes through the hash router without jsdom's own asynchronous hashchange.
function goTo(hash: string) {
  act(() => {
    window.history.pushState(null, '', hash);
    window.dispatchEvent(new Event('hashchange'));
  });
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

it('shows the title, two variants and the seven sections at #/lesson/b03', async () => {
  render(<App />);
  goTo('#/lesson/b03');

  expect(
    screen.getByRole('heading', { level: 1, name: 'JS you will read: everyday JavaScript' }),
  ).toBeDefined();
  expect(within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio')).toHaveLength(
    2,
  );
  expect(screen.getByRole('radio', { name: 'Good: reads the current price' })).toHaveProperty(
    'checked',
    true,
  );
  expect(screen.getByRole('radio', { name: 'Bad: old price from a closure' })).toBeDefined();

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

  // The Good demo has mounted and shows its first prompt.
  expect(await screen.findByText(START_PRINT)).toBeTruthy();
});

it('shows the old price for Bad: old price from a closure after the raise', async () => {
  render(<App />);
  goTo('#/lesson/b03');
  await screen.findByText(START_PRINT);

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: old price from a closure' }));

  // A variant switch starts a new DemoLab session; wait for its new root
  // before clicking the button that belongs to it.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const demoRoot = document.querySelector('.demo-root') as HTMLElement;
  fireEvent.click(await within(demoRoot).findByRole('button', { name: 'Raise price, then print' }));

  const output = await within(demoRoot).findByText(/price now:/);
  const text = output.textContent ?? '';
  expect(text).toContain('label: River mug: 12 coins');
  expect(text).toContain('price now: 17');
});

it('finds the old-value entry by searching "old value" on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'old value' },
  });

  const link = screen.getByRole('link', {
    name: 'A function still shows the old value after a change',
  });
  expect(link.getAttribute('href')).toBe('#/field-guide/function-shows-old-value');
});
