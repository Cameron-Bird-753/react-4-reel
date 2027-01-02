// The render map inside the run script (docs/architecture/render-map-spec.md
// section 5), run as sandbox/runScript.test.ts runs it.
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { MapSnapshot } from '../lab/renderMapCore';
import { compile } from './compile';
import { loadMapSources } from './mapSources';
import { watchMessage } from './protocol';
import { loadReactSources } from './reactSources';
import { readMapSnapshot } from './readMap';
import { buildRunScript } from './runScript';

type Sandbox = { report: ReturnType<typeof vi.fn>; root?: { unmount(): void } };
const w = window as unknown as { r4rSandbox?: Sandbox };
const g = globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean };
let oldAct: boolean | undefined;
let host: HTMLDivElement;

vi.setConfig({ testTimeout: 30000 });

beforeEach(() => {
  oldAct = g.IS_REACT_ACT_ENVIRONMENT;
  g.IS_REACT_ACT_ENVIRONMENT = false;
  host = document.createElement('div');
  host.id = 'root';
  document.body.appendChild(host);
  w.r4rSandbox = { report: vi.fn() };
});

afterEach(() => {
  w.r4rSandbox?.root?.unmount();
  host.remove();
  delete w.r4rSandbox;
  g.IS_REACT_ACT_ENVIRONMENT = oldAct;
});

const CODE = `import { createContext, memo, useContext, useState } from 'react';
const Theme = createContext('light');
const Row = memo(function Row({ name }: { name: string }) { return <li>{name}</li>; });
function Label() { return <b>{useContext(Theme)}</b>; }
export default function App() {
  const [theme, setTheme] = useState('light');
  return (
    <Theme value={theme}>
      <button onClick={() => setTheme('dark')}>go</button>
      <Row key="a" name="a" />
      <Label />
    </Theme>
  );
}`;

async function run(map: Awaited<ReturnType<typeof loadMapSources>>, strict = false, code = CODE) {
  const result = await compile(code);
  if (!result.ok) {
    throw new Error('compile failed');
  }
  const { sources } = await loadReactSources();
  // Tests only: the app page never runs learner code.
  new Function(buildRunScript({ sources, code: result.code, strict, map }))();
  return w.r4rSandbox!.report;
}

function watch(on: boolean) {
  // In the frame `window.parent` is the page; in jsdom it is the window itself.
  window.dispatchEvent(new MessageEvent('message', { data: watchMessage(on), source: window }));
}

const maps = (report: ReturnType<typeof vi.fn>) =>
  report.mock.calls.filter((call) => call[0] === 'map').map((call) => call[1].map as MapSnapshot);

it.each([false, true])('reports the map of the learner code, strict %s', async (strict) => {
  const report = await run(await loadMapSources(), strict);
  expect(report).toHaveBeenCalledWith('ran', {});
  fireEvent.click(screen.getByText('go'));
  await waitFor(() => expect(screen.getByText('dark')).toBeTruthy());
  // Nothing is sent before the page asks.
  expect(maps(report)).toEqual([]);

  watch(true);
  await waitFor(() => expect(maps(report).length).toBeGreaterThan(0));
  const map = readMapSnapshot(structuredClone(maps(report).at(-1)), 'run');
  expect(map?.session).toBe('run');
  expect(map?.nodes.map((node) => [node.name, node.memo, node.parent, node.rendered])).toEqual([
    ['App', false, null, 2],
    ['Row', true, 1, 1],
    ['Label', false, 1, 2],
  ]);
  expect(map?.commits).toHaveLength(2);
  expect(map?.commits[1].renders.find(({ id }) => id === 1)?.reasons).toEqual([
    { kind: 'state', hook: 1, from: '"light"', to: '"dark"', rendering: false },
  ]);
  expect(map?.commits[1].renders.find(({ id }) => id === 3)?.reasons).toEqual([
    { kind: 'context', hook: 1, name: null },
    { kind: 'props', by: 1, earlier: false, changed: [] },
  ]);
  watch(false);
});

it.each([null, { '../lab/renderMapCore': 'throw new Error("x")', './frameMap': 'require("nope")' }])(
  'runs the code without a map when the set-up is missing or fails',
  async (map) => {
    const report = await run(map);
    expect(report).toHaveBeenCalledWith('ran', {});
    fireEvent.click(screen.getByText('go'));
    await waitFor(() => expect(screen.getByText('dark')).toBeTruthy());
  },
);

const TYPES = `import { Component, memo } from 'react';
const Row = memo(function Row() { return null; });
function Tab() { return null; }
function Broken(): never { throw new Error('broken'); }
class Catch extends Component<{ children: unknown }, { stack: string }> {
  state = { stack: '' };
  componentDidCatch(_error: Error, info: { componentStack: string }) { this.setState({ stack: info.componentStack }); }
  static getDerivedStateFromError() { return {}; }
  render() { return this.state.stack ? <pre>{this.state.stack}</pre> : (this.state.stack === '' && !this.failed ? (this.failed = true, this.props.children) : null); }
  failed = false;
}
export default function App() {
  return <><p>{'row ' + String((<Row />).type === Row) + ', tab ' + String((<Tab />).type === Tab)}</p><Catch><Broken /></Catch></>;
}`;

it.each([
  ['without the map', false, 'row true, tab true'],
  // The limit that the panel names: only a component without memo differs.
  ['with the map', true, 'row true, tab false'],
])('keeps types and names of the learner code %s', async (_name, withMap, types) => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  await run(withMap ? await loadMapSources() : null, false, TYPES);
  expect(screen.getByText(types)).toBeTruthy();
  const stack = await waitFor(() => screen.getByText(/at Broken/));
  expect(stack.textContent).toMatch(/at App/);
  expect(stack.textContent).not.toMatch(/Quiet/);
  vi.restoreAllMocks();
});
