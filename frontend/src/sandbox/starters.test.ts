import { waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { compile } from './compile';
import { loadReactSources } from './reactSources';
import { buildRunScript } from './runScript';
import { STARTERS } from './starters';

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

describe('STARTERS', () => {
  it('holds the three general starters with unique ids', () => {
    const ids = STARTERS.map((starter) => starter.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.slice(0, 3)).toEqual(['counter', 'timer-cleanup', 'list-keys']);
  });

  it('starts every starter with a one-line comment', () => {
    for (const starter of STARTERS) {
      expect(starter.code.startsWith('// ')).toBe(true);
    }
  });

  it.each(STARTERS.map((starter) => [starter.id, starter] as const))(
    '%s compiles, imports only react and renders through the run script',
    async (_id, starter) => {
      const result = await compile(starter.code);
      expect(result.ok).toBe(true);
      if (!result.ok) {
        return;
      }
      const required = [...result.code.matchAll(/require\("([^"]+)"\)/g)].map((match) => match[1]);
      for (const name of required) {
        expect(['react', 'react/jsx-dev-runtime']).toContain(name);
      }
      const { sources } = await loadReactSources();
      // Tests only: the app page never runs learner code.
      new Function(buildRunScript({ sources, code: result.code, strict: false }))();
      const report = w.r4rSandbox!.report;
      await waitFor(() => expect(report.mock.calls.some((call) => call[0] === 'ran')).toBe(true), {
        timeout: 5000,
      });
      expect(report.mock.calls.some((call) => call[0] === 'error')).toBe(false);
      expect(host.textContent).not.toBe('');
    },
    15000,
  );
});

async function runStarter(id: string, strict: boolean) {
  const starter = STARTERS.find((candidate) => candidate.id === id)!;
  const result = await compile(starter.code);
  if (!result.ok) {
    throw new Error('compile failed');
  }
  const { sources } = await loadReactSources();
  // Tests only: the app page never runs learner code.
  new Function(buildRunScript({ sources, code: result.code, strict }))();
  const report = w.r4rSandbox!.report;
  await waitFor(() => expect(report.mock.calls.some((call) => call[0] === 'ran')).toBe(true), {
    timeout: 5000,
  });
}

describe('a12 starters', () => {
  it('link to lesson a12 and import only react', () => {
    for (const id of ['a12-analytics', 'a12-duplicate-id']) {
      const starter = STARTERS.find((candidate) => candidate.id === id);
      expect(starter?.lessonId).toBe('a12');
      const imports = [...(starter?.code.matchAll(/from '([^']+)'/g) ?? [])].map((m) => m[1]);
      expect(imports.every((name) => name === 'react')).toBe(true);
    }
  });

  it('a12-analytics sends twice with StrictMode on', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    await runStarter('a12-analytics', true);
    expect(log.mock.calls.filter((call) => call[0] === 'send dashboard-opened')).toHaveLength(2);
  }, 15000);

  it('a12-analytics sends once with StrictMode off', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    await runStarter('a12-analytics', false);
    expect(log.mock.calls.filter((call) => call[0] === 'send dashboard-opened')).toHaveLength(1);
  }, 15000);

  it('a12-duplicate-id renders two inputs with the id name', async () => {
    await runStarter('a12-duplicate-id', false);
    const inputs = host.querySelectorAll('input');
    expect(inputs).toHaveLength(2);
    expect([...inputs].map((input) => input.id)).toEqual(['name', 'name']);
  }, 15000);
});
