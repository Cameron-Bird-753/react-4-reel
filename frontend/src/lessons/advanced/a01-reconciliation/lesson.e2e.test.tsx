// End-to-end test for lesson a01 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m15-spec.md section
// a01): the lesson page shows the title, the three variants, the summary box and
// the seven sections; with the Bad "type change resets" variant, switching a
// widget's view empties its note (the section's "E2E wrong result"); and the
// existing Field Guide entry now links a01.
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
  // A lesson or entry page mounts DemoLab; wait for its teardown microtask
  // before the next test starts a new session.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('shows the title, three variants, the summary box and the seven sections at #/lesson/a01', async () => {
  render(<App />);
  goTo('#/lesson/a01');

  expect(
    screen.getByRole('heading', { level: 1, name: 'Reconciliation deep dive' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(3);
  expect(
    screen.getByRole('radio', { name: 'Good: same type, same position, keys' }),
  ).toHaveProperty('checked', true);
  expect(screen.getByRole('radio', { name: 'Bad: type change resets' })).toBeDefined();
  expect(
    screen.getByRole('radio', { name: 'Bad: conditional position shift' }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(screen.getByText(/Type a note in any widget/)).toBeDefined();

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

  // The Good demo has mounted and shows the widget grid.
  expect(
    await screen.findByRole('heading', {
      name: 'Ops Dashboard: a widget grid that keeps its notes',
    }),
  ).toBeTruthy();
  expect(screen.getByRole('textbox', { name: 'Note for Requests' })).toBeDefined();
});

it('the type-change variant empties the note after switching view (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/a01');
  await screen.findByRole('heading', {
    name: 'Ops Dashboard: a widget grid that keeps its notes',
  });

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: type change resets' }));

  // A variant switch starts a new DemoLab session; wait for its new root
  // before reading the demo it renders.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const demoRoot = document.querySelector('.demo-root') as HTMLElement;

  expect(
    await within(demoRoot).findByRole('heading', {
      name: 'Ops Dashboard: switching the view loses the note',
    }),
  ).toBeTruthy();
  const note = within(demoRoot).getByRole('textbox', { name: 'Note for Requests' });
  fireEvent.change(note, { target: { value: 'check the queue' } });
  fireEvent.click(
    within(demoRoot).getByRole('button', { name: 'Show Requests as a table' }),
  );

  // The wrong result: the table is there, the note is empty.
  expect(within(demoRoot).getByRole('table', { name: 'Requests, table view' })).toBeDefined();
  expect(
    (within(demoRoot).getByRole('textbox', {
      name: 'Note for Requests',
    }) as HTMLInputElement).value,
  ).toBe('');
  expect(within(demoRoot).getAllByText('No note yet.')).toHaveLength(3);
});

it('links a01 from the existing reset-or-persist Field Guide entry', async () => {
  render(<App />);
  goTo('#/field-guide/reset-or-persist-wrong');

  const link = await screen.findByRole('link', {
    name: 'a01: Reconciliation deep dive',
  });
  expect(link.getAttribute('href')).toBe('#/lesson/a01');
});
