// End-to-end test for lesson i06 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m13-spec.md section
// i06): the lesson page shows the title, the three variants, the summary box
// and the seven sections; the outside-provider variant shows "Guest" for the
// item outside the provider (the section's "E2E wrong result"); and a Field
// Guide search finds the new context/value-is-default entry.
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

it('shows the title, three variants, the summary box and the seven sections at #/lesson/i06', async () => {
  render(<App />);
  goTo('#/lesson/i06');

  expect(
    screen.getByRole('heading', { level: 1, name: 'Context basics' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(3);
  expect(
    screen.getByRole('radio', { name: 'Good: provider at the top' }),
  ).toHaveProperty('checked', true);
  expect(
    screen.getByRole('radio', { name: 'Bad: one item outside the provider' }),
  ).toBeDefined();
  expect(
    screen.getByRole('radio', { name: 'Bad: the user passed through five components' }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/The room provides the current user once at the top/),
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
      'Select a message in React DevTools > Components and walk up the tree: the nearest CurrentUserContext provider above it supplies the value the message reads.',
    ),
  ).toBeDefined();
  expect(
    screen.getByText(
      'In React 18 the provider is CurrentUserContext.Provider; in React 19 the context object itself is the provider, and the older .Provider form still works.',
    ),
  ).toBeDefined();
  expect(screen.queryByText(/&quot;|&gt;|&apos;/)).toBeNull();

  // The Good room mounts in a microtask and every message shows the user.
  expect(await screen.findByRole('heading', { name: 'Room: the north wall' })).toBeDefined();
  const list = screen.getByRole('list', { name: 'Messages in the room' });
  const items = within(list).getAllByRole('listitem');
  expect(items).toHaveLength(3);
  for (const item of items) {
    expect(item.textContent).toContain('You');
  }
});

it('the outside-provider variant shows Guest for the item outside it (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/i06');
  await screen.findByRole('heading', { name: 'Room: the north wall' });

  const firstRoot = demoRoot();
  fireEvent.click(
    screen.getByRole('radio', { name: 'Bad: one item outside the provider' }),
  );

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();

  const inside = await within(root).findByRole('list', { name: 'Inside the provider' });
  const insideItems = within(inside).getAllByRole('listitem');
  expect(insideItems).toHaveLength(2);
  for (const item of insideItems) {
    expect(item.textContent).toContain('You');
  }

  const outside = within(root).getByRole('list', { name: 'Outside the provider' });
  const outsideItem = within(outside).getByRole('listitem');
  expect(within(outsideItem).getByText('Guest')).toBeDefined();
  expect(outsideItem.textContent).toContain('Guest');

  // The demo says what the learner should notice.
  expect(
    await within(root).findByText(/The next message is rendered outside the provider/),
  ).toBeDefined();
});

it('finds the context/value-is-default entry from a Field Guide search', async () => {
  const user = userEvent.setup();
  render(<App />);
  goTo('#/field-guide');

  await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'default');

  const link = screen.getByRole('link', { name: 'Context value is the default' });
  expect(link.getAttribute('href')).toBe('#/field-guide/value-is-default');

  goTo('#/field-guide/value-is-default');
  expect(
    screen.getByRole('link', { name: 'i06: Context basics' }),
  ).toBeDefined();
});
