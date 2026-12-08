// End-to-end test for lesson a04 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m15-spec.md section
// a04): the lesson page shows the title, the three variants, the summary box and
// the seven sections; with the Bad "read the DOM before the flush" variant, a
// click adds a row but scrolls to the previous last row (the section's "E2E
// wrong result"). The section names no new Field Guide entry and no new concept
// card, so there is no extra page to open here.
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
  // A lesson page mounts DemoLab; wait for its teardown microtask before the
  // next test starts a new session.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('shows the title, three variants, the summary box and the seven sections at #/lesson/a04', async () => {
  render(<App />);
  goTo('#/lesson/a04');
  // The Good variant asks a prediction first; turn it off so the demo mounts.
  fireEvent.click(screen.getByRole('checkbox', { name: 'Predict first' }));

  expect(
    screen.getByRole('heading', { level: 1, name: 'Batching and flushSync' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(3);
  expect(
    screen.getByRole('radio', { name: 'Good: three updates, one render' }),
  ).toHaveProperty('checked', true);
  expect(
    screen.getByRole('radio', { name: 'Bad: read the DOM before the flush' }),
  ).toBeDefined();
  expect(
    screen.getByRole('radio', { name: 'Bad: flushSync everywhere' }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/React batches the three updates into one render/),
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

  // The Good demo has mounted with its render count and three run buttons.
  expect(
    await screen.findByRole('heading', {
      name: 'Ops Dashboard: one render per batch',
    }),
  ).toBeTruthy();
  expect(screen.getByText(/^Renders: \d+$/)).toBeDefined();
  expect(
    screen.getByRole('button', { name: 'Run three updates in a click' }),
  ).toBeDefined();
  expect(
    screen.getByRole('button', { name: 'Run three updates in a timeout' }),
  ).toBeDefined();
  expect(
    screen.getByRole('button', { name: 'Run three updates in a promise' }),
  ).toBeDefined();
});

it('the read-dom-before-flush click scrolls to the old last row (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/a04');
  // The Good variant asks a prediction first; turn it off so the demo mounts.
  fireEvent.click(screen.getByRole('checkbox', { name: 'Predict first' }));
  await screen.findByRole('heading', {
    name: 'Ops Dashboard: one render per batch',
  });

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(
    screen.getByRole('radio', { name: 'Bad: read the DOM before the flush' }),
  );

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
      name: 'Ops Dashboard: scroll to a row that is not in the DOM yet',
    }),
  ).toBeTruthy();
  const list = within(demoRoot).getByRole('list', { name: 'Activity rows' });
  expect(within(list).getAllByRole('listitem')).toHaveLength(9);

  fireEvent.click(within(demoRoot).getByRole('button', { name: 'Add row and scroll' }));

  // The wrong result: the list has the new row 10, but the click read the DOM
  // before React committed it, so the status names the old last row.
  expect(within(demoRoot).getByRole('status').textContent).toBe(
    'scrolled to row 9, newest is 10',
  );
  expect(within(list).getAllByRole('listitem')).toHaveLength(10);
  expect(within(list).getByText('Row 10')).toBeDefined();
});

it('asks a prediction before the batched Good demo and marks the right choice correct', async () => {
  render(<App />);
  goTo('#/lesson/a04');

  expect(screen.getByText(/With StrictMode off \(the default\), click/)).toBeDefined();
  fireEvent.click(screen.getByRole('radio', { name: 'By 1' }));

  const result = document.querySelector('.variant-prediction-result') as HTMLElement;
  expect(result.textContent).toContain('Correct');
  expect(result.textContent).toContain('React batches the three updates into one render');
  expect(
    await screen.findByRole('heading', { name: 'Ops Dashboard: one render per batch' }),
  ).toBeTruthy();
});
