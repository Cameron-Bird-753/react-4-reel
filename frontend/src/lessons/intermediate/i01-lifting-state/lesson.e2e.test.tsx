// End-to-end test for lesson i01 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m13-spec.md section
// i01): the lesson page shows the title, the three variants, the summary box and
// the seven sections; with the copied-into-child-state variant the page shows
// the section's "E2E wrong result", a list that ignores the new filter; the Field
// Guide search finds the new props-copied entry.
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

it('shows the title, three variants, the summary box and the seven sections at #/lesson/i01', async () => {
  render(<App />);
  goTo('#/lesson/i01');

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'Lifting state and a single source of truth',
    }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(3);
  expect(screen.getByRole('radio', { name: 'Good: one owner' })).toHaveProperty(
    'checked',
    true,
  );
  expect(
    screen.getByRole('radio', { name: 'Bad: filter copied into child state' }),
  ).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: selection in two places' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(screen.getByText(/passes both to FilterBar, ProductList and DetailPane/)).toBeDefined();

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

  // The Good demo mounts in a microtask and shows the owner box.
  expect(
    await screen.findByRole('heading', { name: 'Who owns what' }),
  ).toBeDefined();
});

it('the copied-into-child-state variant ignores the new filter (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/i01');
  await screen.findByRole('heading', { name: 'Who owns what' });

  const firstRoot = demoRoot();
  fireEvent.click(
    screen.getByRole('radio', { name: 'Bad: filter copied into child state' }),
  );

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();
  expect(await within(root).findByText('List filter: all')).toBeDefined();

  fireEvent.change(within(root).getByRole('combobox', { name: 'Filter' }), {
    target: { value: 'garden' },
  });

  expect(within(root).getByText('Page filter: garden')).toBeDefined();
  expect(within(root).getByText('List filter: all')).toBeDefined();
  expect(within(root).getAllByRole('button')).toHaveLength(4);
  expect(within(root).getByRole('button', { name: 'Mug' })).toBeDefined();
});

it('shows the two different selected names in the two-selection variant', async () => {
  render(<App />);
  goTo('#/lesson/i01');
  await screen.findByRole('heading', { name: 'Who owns what' });

  const firstRoot = demoRoot();
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: selection in two places' }));

  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();
  expect(await within(root).findByText('List selection: Mug')).toBeDefined();
  expect(within(root).getByText('Detail selection: Mug')).toBeDefined();

  fireEvent.change(within(root).getByRole('combobox', { name: 'Filter' }), {
    target: { value: 'garden' },
  });

  expect(await within(root).findByText('List selection: Trowel')).toBeDefined();
  expect(within(root).getByText('Detail selection: Mug')).toBeDefined();
});

it('finds "A child ignores new props" by search on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'A child ignores new props' },
  });

  const link = screen.getByRole('link', { name: 'A child ignores new props' });
  expect(link.getAttribute('href')).toBe('#/field-guide/props-copied-into-state');
});
