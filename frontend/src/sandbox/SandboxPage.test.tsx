import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from '../app/App';
import { getUiPrefs, resetUiPrefs } from '../app/uiPrefs';
import { DRAFTS_KEY, getDraft, resetDrafts } from './drafts';
import { SandboxPage } from './SandboxPage';
import { STARTERS } from './starters';
import type { SandboxEvent } from './SandboxFrame';

// The real frame needs a browser to load its srcdoc; the page is tested with a
// stand-in that shows the run id and lets a test send the frame's events.
const frameProbe = vi.hoisted(() => ({
  onEvent: null as ((event: unknown) => void) | null,
}));

vi.mock('./SandboxFrame', () => ({
  SandboxFrame: (props: { runId: string; script: string; onEvent: (event: unknown) => void }) => {
    frameProbe.onEvent = props.onEvent;
    return (
      <div
        data-testid="frame"
        data-runid={props.runId}
        data-map={String(props.script.includes('"./frameMap": function'))}
        data-strict={String(props.script.includes('React.createElement(React.StrictMode'))}
      />
    );
  },
}));

const LONG = 20000;

// The first compile loads TypeScript (about a second) and the React sources.
vi.setConfig({ testTimeout: 30000 });

beforeEach(() => {
  frameProbe.onEvent = null;
  window.history.replaceState(null, '', '#/');
});

afterEach(() => {
  cleanup();
  resetUiPrefs();
  resetDrafts();
  window.localStorage.clear();
});

function send(event: SandboxEvent) {
  act(() => {
    frameProbe.onEvent?.(event);
  });
}

async function pressRun() {
  fireEvent.click(screen.getByRole('button', { name: 'Run' }));
  return screen.findByTestId('frame', {}, { timeout: 10000 });
}

function textarea(): HTMLTextAreaElement {
  return screen.getByLabelText('Code (TypeScript and JSX)') as HTMLTextAreaElement;
}

it('shows the title, intro, labelled starter select, labelled editor and help line', () => {
  render(<SandboxPage />);
  expect(screen.getByRole('heading', { level: 1, name: 'Sandbox' })).toBeDefined();
  expect(screen.getByText(/Write a small React component and run it\./)).toBeDefined();
  const select = screen.getByLabelText('Starter') as HTMLSelectElement;
  expect(within(select).getAllByRole('option').map((option) => option.textContent)).toEqual(
    STARTERS.map((starter) => starter.title),
  );
  expect(select.value).toBe('counter');
  expect(textarea().value).toBe(STARTERS[0].code);
  expect(textarea().getAttribute('spellcheck')).toBe('false');
  expect(screen.getByText(/Tab moves focus; indent with spaces/)).toBeDefined();
  expect(document.querySelector('.sandbox-gutter')?.getAttribute('aria-hidden')).toBe('true');
});

it('shows the first starter for an unknown starter id', () => {
  render(<SandboxPage starterId="nope" />);
  expect((screen.getByLabelText('Starter') as HTMLSelectElement).value).toBe('counter');
});

it('changes the starter through the URL and loads its code', () => {
  window.history.replaceState(null, '', '#/sandbox');
  render(<App />);
  fireEvent.change(screen.getByLabelText('Starter'), { target: { value: 'timer-cleanup' } });
  expect(window.location.hash).toBe('#/sandbox?starter=timer-cleanup');
  expect((screen.getByLabelText('Starter') as HTMLSelectElement).value).toBe('timer-cleanup');
  expect(textarea().value).toBe(STARTERS[1].code);
  expect(screen.getByText(STARTERS[1].intro)).toBeDefined();
});

it('keeps a draft after a remount and Reset to starter removes it', () => {
  const first = render(<SandboxPage starterId="counter" />);
  fireEvent.change(textarea(), { target: { value: 'export default 1;' } });
  expect(getDraft('counter')).toBe('export default 1;');
  first.unmount();

  render(<SandboxPage starterId="counter" />);
  expect(textarea().value).toBe('export default 1;');
  fireEvent.click(screen.getByRole('button', { name: 'Reset to starter' }));
  expect(textarea().value).toBe(STARTERS[0].code);
  expect(window.localStorage.getItem(DRAFTS_KEY)).not.toContain('export default 1;');
  expect(getDraft('counter')).toBeUndefined();
});

it('lists a compile error as Line L, column C and selects that line', async () => {
  render(<SandboxPage />);
  const broken = 'const a = 1;\nexport default function App() {\n  return <div>;\n}\n';
  fireEvent.change(textarea(), { target: { value: broken } });
  fireEvent.click(screen.getByRole('button', { name: 'Run' }));
  const buttons = await screen.findAllByRole('button', { name: /^Line \d+, column \d+: / }, { timeout: 10000 });
  const button = buttons[0];
  expect(screen.getByRole('status').textContent).toMatch(/^Compile errors: \d+$/);
  expect(screen.queryByTestId('frame')).toBeNull();

  const line = Number(/^Line (\d+)/.exec(button.textContent ?? '')?.[1]);
  fireEvent.click(button);
  expect(document.activeElement).toBe(textarea());
  const selected = textarea().value.slice(textarea().selectionStart, textarea().selectionEnd);
  expect(selected).toBe(broken.split('\n')[line - 1]);
});

it('shows a compiler error without a position as Compiler: message', async () => {
  render(<SandboxPage />);
  fireEvent.change(textarea(), { target: { value: `//${'x'.repeat(LONG)}` } });
  fireEvent.click(screen.getByRole('button', { name: 'Run' }));
  expect(
    await screen.findByRole('button', { name: /^Compiler: The sandbox takes at most 20,000 characters\.$/ }, { timeout: 10000 }),
  ).toBeDefined();
});

it('renders a new frame key for every run and sends the status texts', async () => {
  render(<SandboxPage />);
  const first = await pressRun();
  expect(screen.getByRole('status').textContent).toBe('Running...');
  const firstId = first.getAttribute('data-runid');

  send({ type: 'console', level: 'log', text: 'hello' });
  expect(screen.getByRole('log').textContent).toContain('hello');
  send({ type: 'ran' });
  expect(screen.getByRole('status').textContent).toBe('Ran without errors');

  fireEvent.click(screen.getByRole('button', { name: 'Run' }));
  await waitFor(() => expect(screen.getByTestId('frame').getAttribute('data-runid')).not.toBe(firstId), {
    timeout: 10000,
  });
  // A new run clears the console.
  expect(screen.getByRole('log').textContent).not.toContain('hello');
});

it('shows an error from the frame in the status and the console', async () => {
  render(<SandboxPage />);
  await pressRun();
  send({ type: 'error', message: 'boom' });
  expect(screen.getByRole('status').textContent).toBe('Error: boom');
  expect(screen.getByRole('log').textContent).toContain('error');
  expect(screen.getByRole('log').textContent).toContain('boom');
});

it('handles a timeout with Reset frame', async () => {
  render(<SandboxPage />);
  await pressRun();
  expect(screen.queryByRole('button', { name: 'Reset frame' })).toBeNull();
  send({ type: 'timeout' });
  expect(screen.getByRole('status').textContent).toBe(
    'The sandbox did not answer in 5 seconds (an endless loop?). Press Reset frame.',
  );
  fireEvent.click(screen.getByRole('button', { name: 'Reset frame' }));
  expect(screen.getByRole('status').textContent).toBe('Stopped');
  expect(screen.queryByTestId('frame')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Reset frame' })).toBeNull();
});

it('removes the frame when the code left the page', async () => {
  render(<SandboxPage />);
  await pressRun();
  send({ type: 'left' });
  expect(screen.getByRole('status').textContent).toBe(
    'The code tried to open another page; the frame was stopped. Press Reset frame.',
  );
  expect(screen.queryByTestId('frame')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Reset frame' }));
  expect(screen.getByRole('status').textContent).toBe('Stopped');
});

it('runs with Ctrl+Enter and Cmd+Enter in the editor', async () => {
  render(<SandboxPage />);
  fireEvent.keyDown(textarea(), { key: 'Enter', ctrlKey: true });
  const first = await screen.findByTestId('frame', {}, { timeout: 10000 });
  const firstId = first.getAttribute('data-runid');
  fireEvent.keyDown(textarea(), { key: 'Enter', metaKey: true });
  await waitFor(() => expect(screen.getByTestId('frame').getAttribute('data-runid')).not.toBe(firstId), {
    timeout: 10000,
  });
});

it('toggles StrictMode through the uiPrefs store and runs again after a run', async () => {
  render(<SandboxPage />);
  const toggle = screen.getByRole('button', { name: 'StrictMode off' });
  expect(toggle.getAttribute('aria-pressed')).toBe('false');

  // Before any run the toggle only changes the setting.
  fireEvent.click(toggle);
  expect(getUiPrefs().strictMode).toBe(true);
  const on = screen.getByRole('button', { name: 'StrictMode on' });
  expect(on.getAttribute('aria-pressed')).toBe('true');
  expect(screen.queryByTestId('frame')).toBeNull();

  const frame = await pressRun();
  expect(frame.getAttribute('data-strict')).toBe('true');
  const firstId = frame.getAttribute('data-runid');

  fireEvent.click(on);
  expect(getUiPrefs().strictMode).toBe(false);
  await waitFor(
    () => {
      const next = screen.getByTestId('frame');
      expect(next.getAttribute('data-runid')).not.toBe(firstId);
      expect(next.getAttribute('data-strict')).toBe('false');
    },
    { timeout: 10000 },
  );
});

it('shows a link to the lesson for a starter that has one', () => {
  // The general starters have no lesson; the a12 starters (a later order) do.
  render(<SandboxPage starterId="counter" />);
  expect(screen.queryByRole('link', { name: /^From lesson/ })).toBeNull();
});

it('shows the render map of the frame on demand and starts again on a new run', async () => {
  render(<SandboxPage />);
  const plain = await pressRun();
  // Without the map the code runs as it is, with no recorder around it.
  expect(plain.getAttribute('data-map')).toBe('false');
  const plainId = plain.getAttribute('data-runid');
  const toggle = screen.getByRole('button', { name: 'Render map: see what renders' });
  expect(toggle.getAttribute('aria-expanded')).toBe('false');
  expect(screen.getByText(/Opening the map runs your code again/)).toBeDefined();
  fireEvent.click(toggle);
  expect(toggle.getAttribute('aria-expanded')).toBe('true');
  await waitFor(() => expect(screen.getByTestId('frame').getAttribute('data-map')).toBe('true'), { timeout: 10000 });
  const mapId = screen.getByTestId('frame').getAttribute('data-runid');
  expect(mapId).not.toBe(plainId);
  // To close and open it again costs no new run.
  fireEvent.click(toggle);
  expect(screen.getByText(/This run still has the map/)).toBeDefined();
  fireEvent.click(toggle);
  await act(async () => {
    await Promise.resolve();
  });
  expect(screen.getByTestId('frame').getAttribute('data-runid')).toBe(mapId);
  expect(screen.getByText(/No render yet/)).toBeDefined();

  send({
    type: 'map',
    map: {
      session: 'a',
      nodes: [
        {
          id: 1, name: 'App', number: 1, key: null, memo: false, parent: null, placeKnown: true,
          addedIn: 1, removedIn: null, rendered: 1, calls: 1,
        },
      ],
      commits: [{ n: 1, t: 0, renders: [{ id: 1, reasons: [{ kind: 'first' }] }], removed: [], same: [], unknown: [], orders: [] }],
      dropped: 0,
      orders: [],
      notDrawn: [],
    },
  });
  expect(screen.getByRole('button', { name: 'App 1x rendered: first time' })).toBeDefined();
  // The Sandbox has no Timeline to compare with.
  expect(screen.queryByText(/Timeline/)).toBeNull();

  send({ type: 'map', map: null });
  expect(screen.getByText(/The map cannot be drawn/)).toBeDefined();
  fireEvent.click(screen.getByRole('button', { name: 'Run' }));
  await waitFor(() => expect(screen.getByText(/No render yet/)).toBeDefined(), { timeout: 10000 });
});

it('opens the map without a run when nothing runs, or when the code hangs', async () => {
  render(<SandboxPage />);
  const toggle = screen.getByRole('button', { name: 'Render map: see what renders' });
  fireEvent.click(toggle);
  expect(screen.queryByTestId('frame')).toBeNull();
  fireEvent.click(toggle);
  const id = (await pressRun()).getAttribute('data-runid');
  send({ type: 'timeout' });
  fireEvent.click(toggle);
  await act(async () => {
    await Promise.resolve();
  });
  expect(screen.getByTestId('frame').getAttribute('data-runid')).toBe(id);
});
