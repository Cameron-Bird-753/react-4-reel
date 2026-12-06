// End-to-end test for lesson a09 through the app shell
// (docs/architecture/lesson-spec.md sections 1 and 11 and
// lessons-m16-spec.md section a09): the lesson page shows the title, the three
// variants, the summary box and the seven sections; with the Bad "an outside
// click closes the dialog" variant an inside click closes the dialog (the
// section's "E2E wrong result"). The section lists no new Field Guide entry,
// so this test does not search the guide.
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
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
  // A lesson page mounts DemoLab; wait for its teardown microtask before the
  // next test starts a new session.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('shows the title, three variants, the summary box and the seven sections at #/lesson/a09', async () => {
  render(<App />);
  goTo('#/lesson/a09');

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'Portals, bubbling and accessible dialogs',
    }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(3);
  expect(
    screen.getByRole('radio', {
      name: 'Good: a dialog in a portal, with focus handled',
    }),
  ).toHaveProperty('checked', true);
  expect(
    screen.getByRole('radio', { name: 'Bad: an outside click closes the dialog' }),
  ).toBeDefined();
  expect(
    screen.getByRole('radio', { name: 'Bad: an overlay without dialog semantics' }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/rendered with createPortal into a node the demo owns/),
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

  // The Good demo mounts and shows its settings card.
  expect(
    await screen.findByRole('heading', {
      name: 'Ops Dashboard: widget settings in a dialog',
    }),
  ).toBeTruthy();
  expect(
    screen.getByRole('button', { name: 'Open widget settings' }),
  ).toBeDefined();
});

it('the outside-click demo closes the dialog on an inside click (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/a09');
  await screen.findByRole('heading', {
    name: 'Ops Dashboard: widget settings in a dialog',
  });

  const firstRoot = document.querySelector('.demo-root');
  // Keep one act open across the variant switch and the new root's first
  // renders, so the new session settles before the test reads it.
  await act(async () => {
    fireEvent.click(
      screen.getByRole('radio', { name: 'Bad: an outside click closes the dialog' }),
    );
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 100);
    });
  });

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
      name: 'Ops Dashboard: the outside-click check closes the dialog',
    }),
  ).toBeTruthy();

  fireEvent.click(
    within(demoRoot).getByRole('button', { name: 'Open widget settings' }),
  );
  const dialog = await within(demoRoot).findByRole('dialog', {
    name: 'Widget settings',
  });

  // One click on the text inside the dialog: the wrong result closes it.
  fireEvent.click(
    within(dialog).getByText(/Click this sentence inside the dialog/),
  );

  await waitFor(() => expect(within(demoRoot).queryByRole('dialog')).toBeNull());
  expect(
    within(demoRoot).getByText(/outside-click check saw a click outside/),
  ).toBeDefined();
});
