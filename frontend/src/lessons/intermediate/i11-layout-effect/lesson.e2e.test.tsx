// End-to-end test for lesson i11 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m14-spec.md section
// i11): the lesson page shows the title, the three variants, the summary box
// and the seven sections; the measure-in-effect variant's summary and code name
// useEffect and its Timeline shows a plain effect run where the Good variant
// shows a layout effect run (the section's "E2E wrong result"); and a Field
// Guide search finds the new layout-flicker entry.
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
  // A lesson or entry page mounts DemoLab; wait for its teardown microtask
  // before the next test starts a new session.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('shows the title, three variants, the summary box and the seven sections at #/lesson/i11', async () => {
  render(<App />);
  goTo('#/lesson/i11');

  expect(
    screen.getByRole('heading', { level: 1, name: 'useLayoutEffect vs useEffect' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(3);
  expect(
    screen.getByRole('radio', { name: 'Good: measure in useLayoutEffect before the paint' }),
  ).toHaveProperty('checked', true);
  expect(
    screen.getByRole('radio', { name: 'Bad: measure in useEffect after the paint' }),
  ).toBeDefined();
  expect(
    screen.getByRole('radio', { name: 'Bad: a heavy layout effect blocks the paint' }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/The tooltip measures its height and moves below the message in useLayoutEffect/),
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
  // show literally. Check the real text.
  expect(
    screen.getByText(
      'Mount the Good variant and read the Timeline from the top: the layout effect run line comes before the commit line of the render that places the tooltip below the message.',
    ),
  ).toBeDefined();
  expect(screen.queryByText(/&quot;|&gt;|&apos;/)).toBeNull();

  // The Good demo mounts and shows its tooltip heading and chat window.
  await screen.findByRole('heading', { name: 'The tooltip measures before the browser paints' });
  const root = demoRoot();
  expect(root).not.toBeNull();
  expect(within(root).getByRole('heading', { name: 'Room: the north wall' })).toBeDefined();
});

it('the measure-in-effect variant names useEffect and shows a plain effect run (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/i11');
  await screen.findByRole('heading', { name: 'The tooltip measures before the browser paints' });

  // The Good variant's measurement is a layout effect.
  expect(
    await screen.findByRole('button', { name: 'layout effect run TooltipBubble#1 (first run)' }),
  ).toBeDefined();

  const firstRoot = demoRoot();
  fireEvent.click(
    screen.getByRole('radio', { name: 'Bad: measure in useEffect after the paint' }),
  );

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();
  await within(root).findByRole('heading', {
    name: 'The tooltip measures after the browser paints',
  });

  // The section's wrong result: the summary and the code name useEffect.
  expect(screen.getAllByText(/This version measures in useEffect/).length).toBeGreaterThan(0);
  expect(screen.getByRole('group', { name: 'Code for the bad variant' }).textContent).toContain(
    'useEffect',
  );

  // The Timeline shows a plain effect run where the Good variant showed a
  // layout effect run.
  expect(
    await screen.findByRole('button', { name: 'effect run TooltipBubble#1 (first run)' }),
  ).toBeDefined();
  expect(
    screen.queryByRole('button', { name: 'layout effect run TooltipBubble#1 (first run)' }),
  ).toBeNull();
});

it('finds the new i11 layout-flicker entry from a Field Guide search', async () => {
  render(<App />);
  goTo('#/field-guide');
  await screen.findByRole('searchbox', { name: 'Search' });

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'Something jumps or flickers right after it appears' },
  });
  const link = screen.getByRole('link', {
    name: 'Something jumps or flickers right after it appears',
  });
  expect(link.getAttribute('href')).toBe('#/field-guide/layout-flicker');

  goTo('#/field-guide/layout-flicker');
  await screen.findByRole('heading', {
    level: 1,
    name: /A tooltip, menu, badge or panel appears for a frame/,
  });
  expect(screen.getByRole('link', { name: 'i11: useLayoutEffect vs useEffect' })).toBeDefined();
});
