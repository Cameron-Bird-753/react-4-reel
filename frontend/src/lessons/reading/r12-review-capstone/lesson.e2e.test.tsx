// End-to-end test for lesson r12 through the app shell
// (docs/architecture/lesson-spec.md sections 1 and 11 and
// docs/architecture/lessons-m11-spec.md section r12): the lesson page shows the
// title, the two variants, the summary box, the seven sections and the reading
// checklist; with the Bad variant the reveal shows ten seeded issues, which is
// the section's "E2E wrong result". Section r12 lists no new Field Guide entry,
// so there is no new-entry search here.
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

it('shows the title, two variants, the summary box and the seven sections at #/lesson/r12', async () => {
  render(<App />);
  goTo('#/lesson/r12');

  expect(
    screen.getByRole('heading', { level: 1, name: 'Reading capstone: review a code base' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(2);
  expect(
    screen.getByRole('radio', { name: 'Good: the reviewed code base' }),
  ).toHaveProperty('checked', true);
  expect(screen.getByRole('radio', { name: 'Bad: ten seeded issues' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/The Shop \+ Chat code base after the review/),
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
      name: 'Checklist: questions to ask of each file',
    }),
  ).toBeDefined();

  // The Good demo has mounted with the code base in the file viewer.
  await screen.findByRole('heading', { name: 'Review the Shop + Chat code base' });
  const root = demoRoot();
  expect(within(root).getByRole('region', { name: 'File viewer' })).toBeDefined();
  expect(within(root).getByRole('region', { name: 'Model review' })).toBeDefined();
  expect(within(root).getAllByRole('listitem').length).toBeGreaterThanOrEqual(10);
});

it('Bad ten seeded issues reveals ten issues with Field Guide links (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/r12');
  await screen.findByRole('heading', { name: 'Review the Shop + Chat code base' });

  const firstRoot = demoRoot();
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: ten seeded issues' }));

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();
  expect(
    await within(root).findByRole('heading', { name: 'Ten seeded issues in one code base' }),
  ).toBeDefined();
  expect(within(root).queryByRole('region', { name: 'Seeded issues' })).toBeNull();

  fireEvent.click(within(root).getByRole('button', { name: 'Reveal all ten issues' }));

  const issues = within(root).getByRole('region', { name: 'Seeded issues' });
  expect(within(issues).getAllByRole('listitem')).toHaveLength(10);
  const links = within(issues).getAllByRole('link');
  expect(links).toHaveLength(10);
  for (const link of links) {
    expect(link.getAttribute('href')?.startsWith('#/field-guide/')).toBe(true);
  }
  expect(
    within(issues)
      .getByRole('link', { name: /Field Guide entry: The chat rendered without an error boundary/ })
      .getAttribute('href'),
  ).toBe('#/field-guide/whole-page-blank');

  // The reveal also marks the line of the first issue in the viewer.
  expect(within(root).getByRole('region', { name: 'File viewer' }).querySelector('mark')).not.toBeNull();
});
