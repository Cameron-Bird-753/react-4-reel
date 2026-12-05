// End-to-end test for lesson i07 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m14-spec.md section
// i07): the lesson page shows the title, the three variants, the summary box
// and the seven sections; the new-value-object variant's room list render count
// grows while typing (the section's "E2E wrong result"); and a Field Guide
// search finds the new context/everything-rerenders-when-typing entry.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

// The count the room list prints for its own render calls.
function roomListRenders(root: HTMLElement): number {
  const text = within(root).getByText(/^RoomList renders: \d+$/).textContent ?? '';
  return Number(text.match(/\d+/)?.[0] ?? '0');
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

it('shows the title, three variants, the summary box and the seven sections at #/lesson/i07', async () => {
  render(<App />);
  goTo('#/lesson/i07');

  expect(
    screen.getByRole('heading', { level: 1, name: 'Context over-rendering' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(3);
  expect(
    screen.getByRole('radio', { name: 'Good: split contexts with stable values' }),
  ).toHaveProperty('checked', true);
  expect(
    screen.getByRole('radio', { name: 'Bad: a new value object on every render' }),
  ).toBeDefined();
  expect(
    screen.getByRole('radio', { name: 'Bad: one big context, even memoised' }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/The board provides the current user and the typing draft/),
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

  // spotIt steps are plain strings rendered as text, so an HTML entity would
  // show literally (for example "&gt;" instead of ">"). Check the real text.
  expect(
    screen.getByText(
      'Open React DevTools > Profiler settings and switch on "Highlight updates when components render".',
    ),
  ).toBeDefined();
  expect(screen.queryByText(/&quot;|&gt;|&apos;/)).toBeNull();

  // The Good room list mounts and shows its render count.
  await screen.findByRole('heading', { name: 'Rooms' });
  expect(screen.getByText('Signed in as You.')).toBeDefined();
  expect(roomListRenders(demoRoot())).toBeGreaterThan(0);
});

it('the new-value-object room list count grows while typing (E2E wrong result)', async () => {
  const user = userEvent.setup();
  render(<App />);
  goTo('#/lesson/i07');
  await screen.findByRole('heading', { name: 'Rooms' });

  const firstRoot = demoRoot();
  fireEvent.click(
    screen.getByRole('radio', { name: 'Bad: a new value object on every render' }),
  );

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();
  await within(root).findByRole('heading', { name: 'Rooms' });

  const before = roomListRenders(root);
  await user.type(within(root).getByLabelText('Typing draft'), 'hello');
  expect(await within(root).findByText(/draft: hello/)).toBeDefined();

  // StrictMode is on by default, so the count may jump by two per keystroke;
  // the section asks for growth, not an exact number.
  expect(roomListRenders(root) - before).toBeGreaterThanOrEqual(5);
});

it('finds the context/everything-rerenders-when-typing entry from a Field Guide search', async () => {
  const user = userEvent.setup();
  render(<App />);
  goTo('#/field-guide');

  await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'Everything');

  const link = screen.getByRole('link', { name: 'Everything re-renders when I type' });
  expect(link.getAttribute('href')).toBe(
    '#/field-guide/everything-rerenders-when-typing',
  );

  goTo('#/field-guide/everything-rerenders-when-typing');
  expect(
    screen.getByRole('link', { name: 'i07: Context over-rendering' }),
  ).toBeDefined();
});
