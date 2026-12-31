// End-to-end test for lesson r06 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m8-spec.md section
// r06): the lesson page shows the title, the two variants, the summary box, the
// seven sections and the reading checklist; with the Bad variant the demo shows
// the questions a helper has to ask back, which is the section's "E2E wrong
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

it('shows the title, two variants, the summary box and the seven sections at #/lesson/r06', async () => {
  render(<App />);
  goTo('#/lesson/r06');

  expect(
    screen.getByRole('heading', { level: 1, name: 'Asking good questions' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(2);
  expect(screen.getByRole('radio', { name: 'Good: question builder' })).toHaveProperty(
    'checked',
    true,
  );
  expect(screen.getByRole('radio', { name: 'Bad: vague question' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(screen.getByText(/A form with seven fields taken from the troubleshooting steps/)).toBeDefined();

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
      name: 'Checklist: seven fields as questions',
    }),
  ).toBeDefined();

  await screen.findByRole('heading', { name: 'Build a question a helper can answer' });
  expect(
    within(demoRoot()).getAllByRole('textbox', { name: /Expected vs actual|Steps to reproduce/ }),
  ).toHaveLength(2);
});

it('Bad vague question shows the questions-back list (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/r06');
  await screen.findByRole('heading', { name: 'Build a question a helper can answer' });

  const firstRoot = demoRoot();
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: vague question' }));

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();
  expect(
    await within(root).findByRole('heading', { name: 'A vague question gets a vague answer' }),
  ).toBeDefined();

  const questionsBack = within(root).getByRole('region', { name: 'Questions back' });
  const questions = within(questionsBack).getAllByRole('listitem');
  expect(questions).toHaveLength(7);
  expect(questions[0].textContent).toBe(
    'What did you expect to happen, and what happens instead?',
  );
  expect(questions[6].textContent).toBe(
    'What have you already tried, and what changed?',
  );
});
