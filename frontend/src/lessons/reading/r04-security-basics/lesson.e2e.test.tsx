// End-to-end test for lesson r04 through the app shell (docs/architecture/
// lesson-spec.md section 1 and lessons-m8-spec.md section r04): the lesson page
// shows the title, the four variants, the summary box, the seven sections and
// the reading checklist; with the inner-html Bad variant the demo's own status
// line reports the inserted onerror handler, which is the section's "E2E wrong
// result". A Field Guide search finds both new security entries.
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
  // the Bad demos keep the page up, so keep the test output quiet.
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(async () => {
  cleanup();
  // A lesson page mounts DemoLab; wait for its teardown microtask before the
  // next test starts its session.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  vi.restoreAllMocks();
});

it('shows the title, four variants, the summary box and the seven sections at #/lesson/r04', async () => {
  render(<App />);
  goTo('#/lesson/r04');

  expect(screen.getByRole('heading', { level: 1, name: 'Security basics' })).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(4);
  expect(screen.getByRole('radio', { name: 'Good: safe message' })).toHaveProperty(
    'checked',
    true,
  );
  expect(screen.getByRole('radio', { name: 'Bad: inner HTML' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: javascript: URL' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: secret in bundle' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(screen.getByText(/Messages render as text, so React escapes/)).toBeDefined();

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
      name: 'Checklist: questions to ask before outside data reaches the page',
    }),
  ).toBeDefined();

  // The Good demo has mounted and shows the message text and the kept key.
  await screen.findByRole('heading', { name: 'Safe message' });
  const root = demoRoot();
  expect(await within(root).findByText('<img src="x" onerror="">')).toBeDefined();
  expect(within(root).getByText(/API key: kept on the server/)).toBeDefined();
});

it('Bad inner HTML reports the onerror handler (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/r04');
  await screen.findByRole('heading', { name: 'Safe message' });

  const firstRoot = demoRoot();
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: inner HTML' }));

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();
  expect(
    await within(root).findByRole('heading', { name: 'Messages with inner HTML' }),
  ).toBeDefined();

  await waitFor(() =>
    expect(within(root).getByRole('status').textContent).toContain(
      'An element with an onerror handler was inserted',
    ),
  );
  expect(within(root).getByRole('status').textContent).toContain(
    'code from the message would run',
  );
});

it('finds the two r04 security entries on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  const search = screen.getByRole('searchbox', { name: 'Search' });

  fireEvent.change(search, { target: { value: 'script runs from user text' } });
  expect(
    screen
      .getByRole('link', { name: 'Script runs from user text' })
      .getAttribute('href'),
  ).toBe('#/field-guide/script-runs-from-user-text');

  fireEvent.change(search, { target: { value: 'secret visible' } });
  expect(
    screen
      .getByRole('link', { name: 'Secret visible in the browser' })
      .getAttribute('href'),
  ).toBe('#/field-guide/secret-visible-in-browser');
});
