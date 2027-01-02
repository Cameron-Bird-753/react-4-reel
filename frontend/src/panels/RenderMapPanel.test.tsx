// The render map in a real DemoLab, with real lesson demos.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { resetUiPrefs } from '../app/uiPrefs';
import { FilteredGrid } from '../lessons/advanced/a02-memoisation/Grid.good';
import { MemoNewProps } from '../lessons/advanced/a02-memoisation/memo-new-props.bad';
import { MemoRows } from '../lessons/optimisation/o06-long-lists/memo-rows.bad';
import { DemoLab } from './DemoLab';
import { PLAY_MS } from './RenderMapPanel';

const originalSetTimeout = globalThis.setTimeout;

afterEach(async () => {
  vi.useRealTimers();
  cleanup();
  await waitFor(() => expect(globalThis.setTimeout).toBe(originalSetTimeout));
  resetUiPrefs();
  window.localStorage.clear();
});

async function openMap(Demo: React.ComponentType) {
  render(<DemoLab Demo={Demo} controls={['mount']} />);
  await waitFor(() => expect(document.querySelector('.demo-root')?.textContent).toBeTruthy());
  fireEvent.click(screen.getByRole('tab', { name: 'Render map' }));
  return screen.findByRole('group', { name: 'Render map' });
}

const commitLine = () => document.querySelector('.map-commit')?.textContent;
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const type = (value: string) => fireEvent.change(screen.getByRole('searchbox'), { target: { value } });

it('draws the boxes and lights the ones that rendered, with the reason in words', async () => {
  const panel = await openMap(FilteredGrid);
  expect(commitLine()).toBe('Commit 1 of 1: 9 of 9 components rendered.');
  const tree = within(panel).getByRole('list', { name: 'Components in the tree' });
  expect(within(tree).getAllByRole('button')).toHaveLength(9);

  type('e');
  await waitFor(() => expect(commitLine()).toMatch(/^Commit 2 of 2: 1 of \d components rendered\./));
  expect(button(/^FilteredGrid 2x rendered: own state$/)).toBeTruthy();
  const row = button(/^GridRow \(2\) memo 1x key queue not rendered$/);
  expect(document.querySelectorAll('.map-box-lit')).toHaveLength(1);

  fireEvent.click(row);
  expect(row.getAttribute('aria-pressed')).toBe('true');
  expect(panel.textContent).toContain(
    'GridRow (2): It is inside FilteredGrid. It did not render in commit 2. FilteredGrid around it rendered and wrote it again. memo compared',
  );
  expect(panel.textContent).toContain('The Timeline does not list components in memo. This map does.');
});

it('names the props that beat memo', async () => {
  const panel = await openMap(MemoNewProps);
  type('e');
  const row = await screen.findByRole('button', { name: /key queue rendered: different props$/ });
  fireEvent.click(row);
  expect(panel.textContent).toMatch(/Different props: .*\(a new (function|object)\).*So memo did not skip it\./);
});

it('pauses, steps with buttons and arrow keys, and keeps the commit over a tab change', async () => {
  const panel = await openMap(FilteredGrid);
  type('e');
  type('en');
  await waitFor(() => expect(commitLine()).toMatch(/^Commit 3 of 3/));

  fireEvent.click(button('Back'));
  expect(commitLine()).toMatch(/^Commit 2 of 3/);
  expect(button('Pause map').getAttribute('aria-pressed')).toBe('true');
  fireEvent.keyDown(button('Back'), { key: 'ArrowLeft' });
  expect(commitLine()).toMatch(/^Commit 1 of 3/);
  expect(button('Back').getAttribute('aria-disabled')).toBe('true');
  fireEvent.keyDown(button('Next'), { key: 'ArrowRight' });
  expect(commitLine()).toMatch(/^Commit 2 of 3/);

  // The demo goes on, the map stays.
  type('');
  await waitFor(() => expect(commitLine()).toMatch(/^Commit 2 of 4/));
  expect(panel.textContent).toContain('Map paused: the demo keeps running. 2 newer commits.');

  fireEvent.click(screen.getByRole('tab', { name: 'DOM' }));
  fireEvent.click(screen.getByRole('tab', { name: 'Render map' }));
  expect(commitLine()).toMatch(/^Commit 2 of 4/);

  fireEvent.click(button('Newest'));
  expect(commitLine()).toMatch(/^Commit 4 of 4/);
  expect(button('Newest').getAttribute('aria-disabled')).toBe('true');
});

const spoken = () => document.querySelector('.render-map [role="status"]')?.textContent;

it('reads out the answer to a step or a press, and nothing by itself', async () => {
  await openMap(FilteredGrid);
  type('e');
  await waitFor(() => expect(commitLine()).toMatch(/^Commit 2 of 2/));
  expect(document.querySelector('.map-commit')?.getAttribute('aria-live')).toBeNull();
  expect(spoken()).toBe('');
  fireEvent.click(button('Back'));
  expect(spoken()).toMatch(/^Commit 1 of 2/);
  // The demo goes on: the line on the screen changes, the spoken text does not.
  type('en');
  await waitFor(() => expect(commitLine()).toMatch(/^Commit 1 of 3/));
  expect(spoken()).toMatch(/^Commit 1 of 2/);
  fireEvent.click(button(/^FilteredGrid/));
  expect(spoken()).toBe(document.querySelector('.map-story')?.textContent);
  expect(spoken()).toContain('FilteredGrid: It is the top of the tree.');
  fireEvent.click(button('Play slowly'));
  expect(spoken()).toBe('');
});

it('keeps the focus on the button that was pressed, at both ends and on Newest', async () => {
  await openMap(FilteredGrid);
  type('e');
  await waitFor(() => expect(commitLine()).toMatch(/^Commit 2 of 2/));
  const press = (name: string) => {
    button(name).focus();
    fireEvent.click(button(name));
    return document.activeElement?.textContent;
  };
  expect(press('Back')).toBe('Back');
  expect((button('Back') as HTMLButtonElement).disabled).toBe(false);
  expect(press('Back')).toBe('Back');
  expect(commitLine()).toMatch(/^Commit 1 of 2/);
  expect(press('Next')).toBe('Next');
  expect(press('Newest')).toBe('Newest');
  expect(button('Pause map').getAttribute('aria-pressed')).toBe('false');
  // Nothing to do any more: it must not pause the map.
  press('Newest');
  expect(button('Pause map').getAttribute('aria-pressed')).toBe('false');
});

it('takes the focus when a step leaves no box under it', async () => {
  const panel = await openMap(FilteredGrid);
  type('zzz');
  await waitFor(() => expect(commitLine()).toMatch(/^Commit 2 of 2/));
  fireEvent.click(button('Back'));
  const row = button(/^GridRow \(2\)/);
  row.focus();
  fireEvent.keyDown(row, { key: 'ArrowRight' });
  expect(commitLine()).toMatch(/^Commit 2 of 2/);
  expect(document.activeElement).toBe(panel);
});

it('says where a chosen box is when it has no box of its own', async () => {
  const panel = await openMap(MemoRows);
  const group = button(/^Row: /);
  fireEvent.click(group);
  fireEvent.click(button(/^Row memo/));
  expect(panel.querySelector('.map-story')?.textContent).toMatch(/^Row: It is inside/);
  fireEvent.click(group);
  expect(panel.querySelector('.map-story')?.textContent).toBe(
    'Row is in the tree in commit 1, but inside a closed group or not drawn.',
  );
});

it('plays from the first commit and stops at the last', async () => {
  await openMap(FilteredGrid);
  type('e');
  type('en');
  await waitFor(() => expect(commitLine()).toMatch(/^Commit 3 of 3/));
  vi.useFakeTimers();
  fireEvent.click(button('Play slowly'));
  expect(commitLine()).toMatch(/^Commit 1 of 3/);
  act(() => vi.advanceTimersByTime(PLAY_MS));
  expect(commitLine()).toMatch(/^Commit 2 of 3/);
  expect(button('Stop')).toBeTruthy();
  act(() => vi.advanceTimersByTime(PLAY_MS));
  expect(commitLine()).toMatch(/^Commit 3 of 3/);
  expect(button('Play slowly')).toBeTruthy();
});

it('starts again on Reset and shows an empty tree after Unmount', async () => {
  const panel = await openMap(FilteredGrid);
  type('e');
  await waitFor(() => expect(commitLine()).toMatch(/^Commit 2 of 2/));
  fireEvent.click(button('Back'));
  fireEvent.click(button('Reset'));
  await waitFor(() => expect(commitLine()).toMatch(/^Commit 1 of 1/));
  expect(button('Pause map').getAttribute('aria-pressed')).toBe('false');

  fireEvent.click(button('Unmount'));
  await waitFor(() => expect(commitLine()).toMatch(/^Commit 2 of 2: 0 of 0 components rendered\. Removed:/));
  expect(panel.textContent).toContain('No component is on the page in this commit.');
});

it('groups a long list and opens it on demand', async () => {
  await openMap(MemoRows);
  const group = button(/^Row: \d+ of them memo \d+ rendered \(first time\), 0 not\. Open$/);
  expect(group.getAttribute('aria-expanded')).toBe('false');
  fireEvent.click(group);
  expect(group.getAttribute('aria-expanded')).toBe('true');
  expect(screen.getAllByRole('button', { name: /^Row/ })).toHaveLength(31);
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'a' } });
  await waitFor(() => expect(group.textContent).toMatch(/0 rendered, \d+ not\. Close$/));
});
