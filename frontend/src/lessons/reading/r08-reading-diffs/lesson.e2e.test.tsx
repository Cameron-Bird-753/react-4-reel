// End-to-end test for lesson r08 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m11-spec.md section
// r08): the lesson page shows the title, the two variants, the summary box, the
// seven sections and the reading checklist; with the Bad variant the reveal
// shows the two hidden behaviour changes, which is the section's "E2E wrong
// result". The section adds no Field Guide entry, so there is no new-entry
// search here.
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

it('shows the title, two variants, the summary box and the seven sections at #/lesson/r08', async () => {
  render(<App />);
  goTo('#/lesson/r08');

  expect(
    screen.getByRole('heading', { level: 1, name: 'Reading diffs and pull requests' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(2);
  expect(screen.getByRole('radio', { name: 'Good: diff review' })).toHaveProperty(
    'checked',
    true,
  );
  expect(screen.getByRole('radio', { name: 'Bad: looks fine' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/A small Chat change shown as one unified diff/),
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
    screen.getByRole('heading', { level: 3, name: 'Checklist: questions to ask of a diff' }),
  ).toBeDefined();

  // The Good demo has mounted, marks the effect lines and shows three comments.
  await screen.findByRole('heading', { name: 'Read the diff by behaviour' });
  const root = demoRoot();
  const diff = within(root).getByRole('list', { name: 'Unified diff' });
  expect(diff.querySelectorAll('[data-marked="true"]').length).toBeGreaterThan(0);
  expect(
    within(within(root).getByRole('region', { name: 'Review comments' })).getAllByRole(
      'heading',
      { level: 4 },
    ),
  ).toHaveLength(3);
});

it('Bad looks fine reveals the two hidden changes (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/r08');
  await screen.findByRole('heading', { name: 'Read the diff by behaviour' });

  const firstRoot = demoRoot();
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: looks fine' }));

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();
  expect(
    await within(root).findByRole('heading', { name: 'A diff that looks fine' }),
  ).toBeDefined();
  expect(within(root).queryByText('An interval with no cleanup')).toBeNull();
  expect(within(root).queryByText('The list key changed to the index')).toBeNull();

  fireEvent.click(
    within(root).getByRole('button', { name: 'Show what changed in behaviour' }),
  );

  expect(
    await within(root).findByRole('heading', {
      level: 4,
      name: 'An interval with no cleanup',
    }),
  ).toBeDefined();
  expect(
    within(root).getByRole('heading', {
      level: 4,
      name: 'The list key changed to the index',
    }),
  ).toBeDefined();
  expect(
    within(root).getByText(/the timer keeps calling after the panel unmounts/),
  ).toBeDefined();
  expect(
    within(root).getByText(/each row keeps the state of its old position/),
  ).toBeDefined();
});
