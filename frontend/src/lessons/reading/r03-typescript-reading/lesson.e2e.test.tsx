// End-to-end test for lesson r03 through the app shell (docs/architecture/
// lesson-spec.md section 1 and lessons-m8-spec.md section r03): the lesson page
// shows the title, the two variants, the summary box, the seven sections and
// the reading checklist; with the Bad variant the demo's own error boundary
// shows "Cannot read properties of undefined", which is the section's "E2E
// wrong result". A Field Guide search finds the new event-handler-type-errors
// entry. React logs the caught render error, so console.error is silenced.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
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
  // React 19 reports a render error caught by a boundary with console.error;
  // the Bad demo shows its own box, so keep the test output quiet.
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(async () => {
  cleanup();
  // A lesson page mounts DemoLab; wait for its teardown microtask before the
  // next test starts its session.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  vi.restoreAllMocks();
});

it('shows the title, two variants, the summary box and the seven sections at #/lesson/r03', async () => {
  render(<App />);
  goTo('#/lesson/r03');

  expect(
    screen.getByRole('heading', { level: 1, name: 'TypeScript for React readers' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(2);
  expect(screen.getByRole('radio', { name: 'Good: typed order' })).toHaveProperty(
    'checked',
    true,
  );
  expect(screen.getByRole('radio', { name: 'Bad: types that lie' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/An order panel whose types say what it expects/),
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
    screen.getByRole('heading', {
      level: 3,
      name: 'Checklist: questions to ask before trusting a type',
    }),
  ).toBeDefined();

  // The Good demo has mounted and handles the missing customer with a message.
  await screen.findByRole('heading', { name: 'Typed order' });
  const root = demoRoot();
  expect(within(root).getByText('No customer name yet')).toBeDefined();
  expect(within(root).getByRole('region', { name: 'Read the types' })).toBeDefined();
});

it('Bad types that lie shows the boundary message (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/r03');
  await screen.findByRole('heading', { name: 'Typed order' });

  const firstRoot = demoRoot();
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: types that lie' }));

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();
  expect(
    await within(root).findByRole('heading', { name: 'Types that lie' }),
  ).toBeDefined();

  const box = await within(root).findByRole('alert');
  expect(box.textContent).toContain('Error boundary');
  expect(box.textContent).toMatch(/Cannot read properties of undefined/);
  expect(box.textContent).toMatch(/toUpperCase/);
});

it('finds the event-handler entry by searching "event handler type errors" on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'event handler type errors' },
  });

  expect(
    screen
      .getByRole('link', { name: 'Event handler type errors' })
      .getAttribute('href'),
  ).toBe('#/field-guide/event-handler-type-errors');
});
