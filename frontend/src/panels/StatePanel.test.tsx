import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { resetUiPrefs } from '../app/uiPrefs';
import { labBus } from '../lab/bus';
import { labResources } from '../lab/resources';
import { labValues } from '../lab/values';
import { CleanClock, LeakyClock, clearLeakyIntervals } from '../lessons/__fixtures__/clock';
import { Counter } from '../lessons/__fixtures__/counter';
import { LongValueDemo, TogglePair } from '../lessons/__fixtures__/state';
import { HooksProbe } from '../lessons/__fixtures__/trace-hooks';
import { DemoLab } from './DemoLab';
import { PREVIEW_MAX, previewValue } from './StatePanel';

// Captured before any session patches the globals.
const originalSetTimeout = globalThis.setTimeout;

beforeEach(() => {
  labBus.clear();
  labValues.clear();
  labResources.clear();
});

afterEach(async () => {
  cleanup();
  // DemoLab's teardown is a microtask; wait until the tracker restored the
  // globals before clearing the fixture's leftover timers.
  await waitFor(() => expect(globalThis.setTimeout).toBe(originalSetTimeout));
  clearLeakyIntervals();
  labBus.clear();
  labValues.clear();
  labResources.clear();
  // No global test setup: this file renders DemoLabs and relies on the
  // StrictMode default, so reset the store and storage here.
  resetUiPrefs();
  window.localStorage.clear();
});

async function openStateTab(): Promise<void> {
  fireEvent.click(await screen.findByRole('tab', { name: 'State & leaks' }));
  await screen.findByRole('heading', { name: 'Hook values' });
}

// StrictMode is off by default, so a session has exactly one render per mount
// and the leak tests see one interval and one instance.
async function expectOneRenderPerMount(): Promise<void> {
  await waitFor(() =>
    expect(labBus.getEvents().filter((event) => event.kind === 'render')).toHaveLength(1),
  );
}

it('previewValue keeps short values and cuts long ones at 80 characters', () => {
  expect(previewValue('abc')).toBe('"abc"');
  const cut = previewValue('x'.repeat(200));
  expect(cut).toHaveLength(PREVIEW_MAX);
  expect(cut.endsWith('…')).toBe(true);
});

it('shows a state hook value and updates it after a click', async () => {
  render(<DemoLab Demo={Counter} />);
  await screen.findByText('Count: 0');
  await openStateTab();

  await waitFor(() => expect(document.querySelector('.state-preview')?.textContent).toBe('0'));
  expect(screen.getByText('hook 1 (state)')).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'Add one' }));

  await waitFor(() => expect(document.querySelector('.state-preview')?.textContent).toBe('1'));
});

it('lists every traced hook kind for an instance', async () => {
  render(<DemoLab Demo={HooksProbe} />);
  await screen.findByText(/count:2 total:10/);
  await openStateTab();

  await waitFor(() => {
    const kinds = Array.from(
      document.querySelectorAll('.state-hook-kind'),
      (item) => item.textContent ?? '',
    );
    expect(kinds).toEqual([
      'hook 1 (state)',
      'hook 2 (reducer)',
      'hook 3 (ref)',
      'hook 4 (memo)',
      'hook 5 (callback)',
      'hook 6 (context)',
    ]);
  });
});

it('lists a leaked interval with LEAK: owner unmounted after Unmount', async () => {
  render(<DemoLab Demo={LeakyClock} controls={['mount', 'strict']} />);
  await screen.findByText('Tick: 0');
  await expectOneRenderPerMount();
  await openStateTab();

  await waitFor(() => expect(screen.getByText('"setInterval 1000 ms"')).toBeTruthy());
  expect(screen.getByText(/owner LeakyClock/)).toBeTruthy();
  expect(screen.queryByText(/LEAK:/)).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: 'Unmount' }));

  await waitFor(() => expect(screen.getByText('LEAK: owner unmounted')).toBeTruthy());
  expect(screen.getByText('LeakyClock (unmounted)')).toBeTruthy();
});

it('shows no alive interval after a clock with cleanup unmounts', async () => {
  render(<DemoLab Demo={CleanClock} controls={['mount', 'strict']} />);
  await screen.findByText('Tick: 0');
  await expectOneRenderPerMount();
  await openStateTab();

  await waitFor(() => expect(screen.getByText('"setInterval 1000 ms"')).toBeTruthy());

  fireEvent.click(screen.getByRole('button', { name: 'Unmount' }));

  await waitFor(() =>
    expect(
      labResources.getSnapshot().resources.filter((resource) => resource.alive),
    ).toHaveLength(0),
  );
  expect(screen.queryByText('"setInterval 1000 ms"')).toBeNull();
  expect(screen.queryByText(/LEAK:/)).toBeNull();
});

it('cuts a long hook value preview to 80 characters', async () => {
  render(<DemoLab Demo={LongValueDemo} />);
  await screen.findByText(/Value length: \d+/);
  await openStateTab();

  await waitFor(() => expect(document.querySelector('.state-preview')).not.toBeNull());
  const preview = document.querySelector('.state-preview')?.textContent ?? '';
  expect(preview).toHaveLength(PREVIEW_MAX);
  expect(preview.endsWith('…')).toBe(true);
});

it('lists mounted instances before unmounted ones', async () => {
  render(<DemoLab Demo={TogglePair} />);
  await screen.findByRole('button', { name: 'Toggle second' });
  await openStateTab();

  await waitFor(() => expect(document.querySelectorAll('.state-instance')).toHaveLength(3));

  fireEvent.click(screen.getByRole('button', { name: 'Toggle second' }));

  await waitFor(() => {
    const headings = Array.from(
      document.querySelectorAll('.state-instance h4'),
      (item) => item.textContent ?? '',
    );
    expect(headings).toEqual(['TogglePair', 'Counter', 'Counter (2) (unmounted)']);
  });
});
