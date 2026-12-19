import { fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { compile } from './compile';
import { loadReactSources } from './reactSources';
import { buildRunScript } from './runScript';

type Sandbox = { report: ReturnType<typeof vi.fn>; root?: { unmount(): void } };
const w = window as unknown as { r4rSandbox?: Sandbox };
const g = globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean };

let oldAct: boolean | undefined;
let host: HTMLDivElement;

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
  vi.restoreAllMocks();
});

async function run(source: string, strict: boolean) {
  const result = await compile(source);
  if (!result.ok) {
    throw new Error(`compile failed: ${JSON.stringify(result.errors)}`);
  }
  return runCode(result.code, strict);
}

async function runCode(code: string, strict: boolean) {
  const { sources } = await loadReactSources();
  // Tests only: the app page never runs learner code.
  new Function(buildRunScript({ sources, code, strict }))();
  return w.r4rSandbox!.report;
}

function calls(report: ReturnType<typeof vi.fn>, type: string) {
  return report.mock.calls.filter((c) => c[0] === type);
}

const COUNTER = `import { useState } from 'react';
export default function App() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>Clicked {n}</button>;
}`;

describe('buildRunScript', () => {
  it('renders a counter that reacts to a click and reports ran once', async () => {
    const report = await run(COUNTER, false);
    const button = await screen.findByText('Clicked 0', {}, { timeout: 5000 });
    fireEvent.click(button);
    await waitFor(() => expect(screen.getByText('Clicked 1')).toBeTruthy());
    expect(calls(report, 'ran')).toHaveLength(1);
    expect(calls(report, 'error')).toHaveLength(0);
  }, 15_000);

  const EFFECT = `import { useEffect } from 'react';
export default function App() {
  useEffect(() => { console.log('effect'); }, []);
  return <p>hi</p>;
}`;

  it('runs a mount effect twice with strict: true', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    await run(EFFECT, true);
    await waitFor(() => expect(log).toHaveBeenCalledTimes(2));
  }, 15_000);

  it('runs a mount effect once with strict: false', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const report = await run(EFFECT, false);
    expect(calls(report, 'ran')).toHaveLength(1);
    expect(log).toHaveBeenCalledTimes(1);
  }, 15_000);

  it('reports the import error for a module that is not in the table', async () => {
    const report = await runCode(
      'Object.defineProperty(exports, "__esModule", { value: true });\nvar x = require("lodash");\nexports.default = function App() { return null; };',
      false,
    );
    expect(report).toHaveBeenCalledWith('error', {
      message: 'Only react, react-dom and react-dom/client can be imported here: lodash',
    });
    expect(calls(report, 'ran')).toHaveLength(0);
  });

  it('reports an error when the default export is not a function', async () => {
    const report = await runCode('exports.default = "nope";', false);
    expect(report).toHaveBeenCalledWith('error', {
      message: 'export default must be a component (a function).',
    });
    expect(calls(report, 'ran')).toHaveLength(0);
  });

  it('reports a render error and no ran', async () => {
    const report = await run(
      `export default function App() { throw new Error('boom'); return null; }`,
      false,
    );
    await waitFor(() => expect(calls(report, 'error').length).toBeGreaterThan(0));
    expect(calls(report, 'error')[0][1].message).toContain('boom');
    expect(calls(report, 'ran')).toHaveLength(0);
  }, 15_000);

  it('stores the root as window.r4rSandbox.root', async () => {
    await run(COUNTER, false);
    expect(typeof w.r4rSandbox?.root?.unmount).toBe('function');
  }, 15_000);
});
