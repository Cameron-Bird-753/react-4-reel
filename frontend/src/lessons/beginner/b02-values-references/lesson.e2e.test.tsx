// End-to-end test for lesson b02 through the app shell
// (docs/architecture/lesson-spec.md section 1): the lesson page shows the
// title, the three variants and the seven sections; the same-object Bad variant
// shows the new title under both names after "Copy and rename"; the identity
// concept card and the Field Guide entry are reachable.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { App } from '../../../app/App';
import { labValues } from '../../../lab/values';

const START_COPY = 'Click "Copy and rename" to copy the card.';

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

it('shows the title, three variants and the seven sections at #/lesson/b02', async () => {
  render(<App />);
  goTo('#/lesson/b02');

  expect(
    screen.getByRole('heading', { level: 1, name: 'JS: values, references, copying' }),
  ).toBeDefined();
  expect(within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio')).toHaveLength(
    3,
  );
  expect(screen.getByRole('radio', { name: 'Good: copies properly' })).toHaveProperty(
    'checked',
    true,
  );
  expect(screen.getByRole('radio', { name: 'Bad: same object' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: shallow copy' })).toBeDefined();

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
  expect(await screen.findByText(START_COPY)).toBeTruthy();
});

it('shows the new title twice for Bad: same object after Copy and rename', async () => {
  render(<App />);
  goTo('#/lesson/b02');
  await screen.findByText(START_COPY);

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: same object' }));

  // A variant switch starts a new DemoLab session; wait for its new root
  // before clicking the button that belongs to it.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const demoRoot = document.querySelector('.demo-root') as HTMLElement;
  fireEvent.click(await within(demoRoot).findByRole('button', { name: 'Copy and rename' }));

  const output = await within(demoRoot).findByText(/original === copy:/);
  const text = output.textContent ?? '';
  expect(text.match(/"title":"Dawn Watch \(copy\)"/g)).toHaveLength(2);
  expect(text).toContain('original === copy: true');
});

it('shows the identity concept card at #/concepts/identity', () => {
  render(<App />);
  goTo('#/concepts/identity');

  expect(screen.getByRole('heading', { level: 1, name: 'Identity' })).toBeDefined();
  for (const section of ['Plain', 'Technical', 'Visual', 'Lessons']) {
    expect(screen.getByRole('heading', { level: 2, name: section })).toBeDefined();
  }
  expect(screen.getByText(/=== follows the arrows/)).toBeDefined();
  expect(
    screen.getByRole('link', { name: 'b02: JS: values, references, copying' }),
  ).toBeDefined();
});

it('finds the copy entry by searching "copy" on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'copy' },
  });

  const link = screen.getByRole('link', { name: 'Changing a copy also changes the original' });
  expect(link.getAttribute('href')).toBe('#/field-guide/copy-changes-original');
});
