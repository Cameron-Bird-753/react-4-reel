// End-to-end test for lesson i08 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m14-spec.md section
// i08): the lesson page shows the title, the three variants, the summary box
// and the seven sections; the hook-in-condition variant shows the error message
// after the toggle (the section's "E2E wrong result"); and the Field Guide
// entry lists i08. React logs the caught render error to the Console, so the
// tests silence console.error and restore it afterwards.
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
  // the demo shows its own box, so keep the test output quiet.
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(async () => {
  cleanup();
  // A lesson page mounts DemoLab; wait for its teardown microtask before the
  // next test starts a new session.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  vi.restoreAllMocks();
});

it('shows the title, three variants, the summary box and the seven sections at #/lesson/i08', async () => {
  render(<App />);
  goTo('#/lesson/i08');

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'Custom hooks and the rules of hooks',
    }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(3);
  expect(
    screen.getByRole('radio', { name: 'Good: a custom hook with its own state' }),
  ).toHaveProperty('checked', true);
  expect(
    screen.getByRole('radio', { name: 'Bad: a hook inside a condition' }),
  ).toBeDefined();
  expect(
    screen.getByRole('radio', { name: 'Bad: a custom hook does not share state' }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(screen.getByText(/Both panels call useRoomMessages/)).toBeDefined();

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
      'In your editor, look for the react-hooks/rules-of-hooks squiggle on a useState, useEffect or custom hook call inside an if, a loop or after a return. This app switches the rule off in its own *.bad.tsx files, so to see it for the Bad demo, copy that code into a file whose name does not end in .bad.tsx.',
    ),
  ).toBeDefined();
  expect(screen.queryByText(/&quot;|&gt;|&apos;/)).toBeNull();

  // The Good demo mounts and its two panels show their own state.
  await screen.findByRole('heading', { name: 'Two panels, two copies' });
  expect(screen.getByText('Inbox messages: 2')).toBeDefined();
  expect(screen.getByText('Digest messages: 2')).toBeDefined();
});

it('the hook-in-condition variant shows the error message after the toggle (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/i08');
  await screen.findByRole('heading', { name: 'Two panels, two copies' });

  const firstRoot = demoRoot();
  fireEvent.click(
    screen.getByRole('radio', { name: 'Bad: a hook inside a condition' }),
  );

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();
  await within(root).findByRole('heading', { name: 'One toggle, two hook lists' });

  fireEvent.click(within(root).getByRole('button', { name: 'Hide draft box' }));

  const box = await within(root).findByRole('alert');
  expect(box.textContent).toContain('Error boundary');
  expect(box.textContent).toMatch(/Rendered fewer hooks than expected/);
  // The demo names the slot shift before the boundary message.
  expect(within(root).getByText(/slot 2 was 'draft', now 'scroll'/)).toBeDefined();
});

it('lists i08 on the errors/hooks-count-changed Field Guide entry', async () => {
  render(<App />);
  goTo('#/field-guide/hooks-count-changed');

  expect(
    screen.getByRole('link', { name: 'i08: Custom hooks and the rules of hooks' }),
  ).toBeDefined();
});
