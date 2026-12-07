// End-to-end test for lesson r11 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m11-spec.md section
// r11): the lesson page shows the title, the two variants, the summary box, the
// seven sections and the reading checklist; with the Bad variant the reveal
// shows the four hidden render costs, which is the section's "E2E wrong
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

it('shows the title, two variants, the summary box and the seven sections at #/lesson/r11', async () => {
  render(<App />);
  goTo('#/lesson/r11');

  expect(
    screen.getByRole('heading', { level: 1, name: 'Performance reading' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(2);
  expect(screen.getByRole('radio', { name: 'Good: cost reader' })).toHaveProperty(
    'checked',
    true,
  );
  expect(screen.getByRole('radio', { name: 'Bad: hidden costs' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/A small note list annotated with the five places render cost comes from/),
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
      name: 'Checklist: questions to ask before you profile',
    }),
  ).toBeDefined();

  // The Good demo has mounted with its live counter and estimate.
  await screen.findByRole('heading', { name: 'The cost reader' });
  const root = demoRoot();
  expect(within(root).getByText(/Note list renders: \d+/)).toBeDefined();
  expect(
    within(root).getByRole('radio', { name: '1 render per keystroke' }),
  ).toHaveProperty('checked', true);
  expect(
    within(root).getByRole('region', { name: 'Where the cost comes from' }),
  ).toBeDefined();
});

it('Bad hidden costs reveals four costs (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/r11');
  await screen.findByRole('heading', { name: 'The cost reader' });

  const firstRoot = demoRoot();
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: hidden costs' }));

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();
  expect(
    await within(root).findByRole('heading', { name: 'The four hidden costs' }),
  ).toBeDefined();
  expect(within(root).queryByRole('region', { name: 'Hidden costs' })).toBeNull();

  fireEvent.click(
    within(root).getByRole('button', { name: 'Reveal the four hidden costs' }),
  );

  const costs = within(root).getByRole('region', { name: 'Hidden costs' });
  expect(within(costs).getAllByRole('listitem')).toHaveLength(4);
  for (const title of [
    'Sorting in render on each keystroke',
    'A new context value object',
    'An inline object prop to a memo child',
    'An effect chain that sets state',
  ]) {
    expect(within(costs).getByRole('heading', { level: 4, name: title })).toBeDefined();
  }
  expect(
    within(costs).getByText(/Sorted board renders" climbs on every parent render/),
  ).toBeDefined();
});
