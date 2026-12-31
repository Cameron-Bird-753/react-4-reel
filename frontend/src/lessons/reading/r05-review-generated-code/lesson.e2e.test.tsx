// End-to-end test for lesson r05 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m8-spec.md section
// r05): the lesson page shows the title, the two variants, the summary box, the
// seven sections and the reading checklist; the Good checklist passes every
// item; and with the Bad variant, "Run review" shows the five findings with
// their Field Guide links, which is the section's "E2E wrong result". The
// section adds no Field Guide entry, so there is no new-entry search here.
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

it('shows the title, two variants, the summary box and the seven sections at #/lesson/r05', async () => {
  render(<App />);
  goTo('#/lesson/r05');

  expect(
    screen.getByRole('heading', { level: 1, name: 'Reviewing AI-generated React code' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(2);
  expect(screen.getByRole('radio', { name: 'Good: clean review' })).toHaveProperty(
    'checked',
    true,
  );
  expect(screen.getByRole('radio', { name: 'Bad: plausible but wrong' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/passes a checklist built from the Field Guide categories/),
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
      name: 'Checklist: questions to ask of generated code',
    }),
  ).toBeDefined();

  // The Good demo has mounted and every checklist item passes with its reason.
  await screen.findByRole('heading', { name: 'Review the generated SearchPanel' });
  const root = demoRoot();
  const checklist = within(root).getByRole('region', { name: 'Review checklist' });
  expect(within(checklist).getAllByText(/^Pass:/)).toHaveLength(7);
  expect(within(checklist).getByText(/The cleanup sets ignore and aborts the request/)).toBeDefined();
});

it('Bad plausible but wrong shows five findings after Run review (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/r05');
  await screen.findByRole('heading', { name: 'Review the generated SearchPanel' });

  const firstRoot = demoRoot();
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: plausible but wrong' }));

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();
  expect(
    await within(root).findByRole('heading', { name: 'Review a plausible SearchPanel' }),
  ).toBeDefined();
  expect(within(root).queryByRole('region', { name: 'Findings' })).toBeNull();

  fireEvent.click(within(root).getByRole('button', { name: 'Run review' }));

  const findings = within(root).getByRole('region', { name: 'Findings' });
  expect(within(findings).getAllByRole('heading', { level: 4 })).toHaveLength(5);
  expect(
    within(findings).getAllByRole('link').map((link) => link.getAttribute('href')),
  ).toEqual([
    '#/field-guide/late-update-after-unmount',
    '#/field-guide/old-results-appear',
    '#/field-guide/typed-text-jumps-row',
    '#/field-guide/cant-reach-with-tab',
    '#/field-guide/ts-happy-app-crashes',
  ]);
});
