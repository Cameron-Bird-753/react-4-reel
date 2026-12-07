// End-to-end test for lesson r07 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m11-spec.md section
// r07): the lesson page shows the title, the two variants, the summary box, the
// seven sections and the reading checklist; the Bad variant still passes after
// the mutation toggle, which is the section's "E2E wrong result"; and a Field
// Guide search finds the new test-passes-tests-nothing entry.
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
  // next test starts its session.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('shows the title, two variants, the summary box and the seven sections at #/lesson/r07', async () => {
  render(<App />);
  goTo('#/lesson/r07');

  expect(screen.getByRole('heading', { level: 1, name: 'Reading tests' })).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(2);
  expect(screen.getByRole('radio', { name: 'Good: test reader' })).toHaveProperty(
    'checked',
    true,
  );
  expect(screen.getByRole('radio', { name: 'Bad: tests nothing' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/A CartPanel and its Testing Library test side by side/),
  ).toBeDefined();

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

  // The reading checklist is part of the lesson text.
  expect(
    screen.getByRole('heading', { level: 3, name: 'Checklist: what a test must show' }),
  ).toBeDefined();

  // The Good demo has mounted and outlines the part of the first test line.
  await screen.findByRole('heading', { name: 'Read the test beside the component' });
  const root = demoRoot();
  expect(
    within(root).getByRole('list', { name: 'Products' }).getAttribute('data-outlined'),
  ).toBe('true');
  expect(
    within(root).getByText(/Outlined part: the product list \(role=list/),
  ).toBeDefined();
});

it('Bad tests nothing still passes after the mutation toggle (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/r07');
  await screen.findByRole('heading', { name: 'Read the test beside the component' });

  const firstRoot = demoRoot();
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: tests nothing' }));

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();
  expect(
    await within(root).findByRole('heading', { name: 'A test that tests nothing' }),
  ).toBeDefined();
  expect(within(root).queryByText(/still passes/i)).toBeNull();

  fireEvent.click(within(root).getByRole('button', { name: 'Break the component (mutation)' }));

  expect(
    await within(root).findByText(
      /The component is broken, and the suite still passes: 3 tests passed, 0 failed\./,
    ),
  ).toBeDefined();

  // The component under test is broken on screen at the same time.
  fireEvent.click(within(root).getByRole('button', { name: 'Add Jam to cart' }));
  expect(within(root).getByText('Cart: 0 items')).toBeDefined();
  expect(within(root).getByText('Total: $0.00')).toBeDefined();
});

it('finds the new entry by searching "feature is broken" on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'feature is broken' },
  });

  const link = screen.getByRole('link', { name: 'A test passes but the feature is broken' });
  expect(link.getAttribute('href')).toBe('#/field-guide/test-passes-tests-nothing');
});
