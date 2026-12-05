// End-to-end test for lesson b08 through the app shell
// (docs/architecture/lesson-spec.md section 1): the lesson page shows the
// title, the three variants, the summary box and the seven sections; with the
// Bad string-price variant the cart total shows "01212"; the data-flow concept
// page and a Field Guide search for the new TypeScript entry work.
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

it('shows the title, three variants, the summary box and the seven sections at #/lesson/b08', async () => {
  render(<App />);
  goTo('#/lesson/b08');

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'Props and the tree: one-way data flow and types',
    }),
  ).toBeDefined();
  expect(within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio')).toHaveLength(
    3,
  );
  expect(
    screen.getByRole('radio', { name: 'Good: one owner, props down' }),
  ).toHaveProperty('checked', true);
  expect(screen.getByRole('radio', { name: 'Bad: mutating a prop' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: a string price' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(screen.getByText(/the discount runs in the parent/)).toBeDefined();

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

  // The Good demo has mounted and shows its cart total.
  expect(await screen.findByText('Cart total: 10.00')).toBeTruthy();
});

it('the string-price variant shows the cart total 01212', async () => {
  render(<App />);
  goTo('#/lesson/b08');
  await screen.findByText('Cart total: 10.00');

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: a string price' }));

  // A variant switch starts a new DemoLab session; wait for its new root
  // before reading the demo it renders.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const demoRoot = document.querySelector('.demo-root') as HTMLElement;

  // The wrong result: the total joined two string prices instead of adding them.
  expect(await within(demoRoot).findByText('Cart total: 01212')).toBeTruthy();
  expect(within(demoRoot).getByText('Cable price: 12')).toBeDefined();
});

it('shows the data-flow concept card at #/concepts/data-flow', () => {
  render(<App />);
  goTo('#/concepts/data-flow');

  expect(screen.getByRole('heading', { level: 1, name: 'Data flow' })).toBeDefined();
  for (const section of ['Plain', 'Technical', 'Visual', 'Lessons']) {
    expect(screen.getByRole('heading', { level: 2, name: section })).toBeDefined();
  }
  expect(
    screen.getByRole('link', { name: 'b08: Props and the tree: one-way data flow and types' }),
  ).toBeDefined();
});

it('finds the TypeScript entry by searching "TypeScript shows no error" on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'TypeScript shows no error' },
  });

  const link = screen.getByRole('link', {
    name: 'TypeScript shows no error, but the app shows nonsense or crashes',
  });
  expect(link.getAttribute('href')).toBe('#/field-guide/ts-happy-app-crashes');
});
