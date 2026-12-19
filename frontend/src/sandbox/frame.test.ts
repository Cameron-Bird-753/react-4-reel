// @ts-expect-error -- @types/node is not a frontend dependency; this test only
// uses readFileSync as the fallback below (same as theme.test.ts: Vitest stubs
// CSS imports, so the `?raw` text is empty).
import { readFileSync } from 'node:fs';
// @ts-expect-error -- same reason: no @types/node.
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import indexCssRaw from '../index.css?raw';
import { FRAME_CSP, frameDocument } from './frame';

const indexCss: string = indexCssRaw || readFileSync(fileURLToPath(import.meta.url).replace(/[\\/]sandbox[\\/][^\\/]*$/, '/index.css'), 'utf8');

function token(css: string, name: string): string | undefined {
  return new RegExp(`${name}:\\s*([^;]+);`).exec(css)?.[1]?.trim();
}

describe('frameDocument', () => {
  const html = frameDocument();
  const doc = new DOMParser().parseFromString(html, 'text/html');

  it('has the exact deny-all policy', () => {
    expect(FRAME_CSP).toBe(
      "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; form-action 'none'; base-uri 'none'",
    );
  });

  it('puts the CSP meta first in head', () => {
    const first = doc.head.firstElementChild;
    expect(first?.getAttribute('http-equiv')).toBe('Content-Security-Policy');
    expect(first?.getAttribute('content')).toBe(FRAME_CSP);
  });

  it('has no URL and no src attribute', () => {
    expect(html).not.toMatch(/https?:/);
    expect(html).not.toContain('src=');
  });

  it('has a root element and one script', () => {
    expect(doc.getElementById('root')).not.toBeNull();
    expect(doc.querySelectorAll('script')).toHaveLength(1);
  });

  it('checks the sender and runs the script through textContent', () => {
    expect(html).toContain('event.source === window.parent');
    expect(html).toContain('textContent');
    expect(html).not.toContain('eval(');
  });

  it('uses the colour values of index.css', () => {
    const style = doc.querySelector('style')?.textContent ?? '';
    for (const name of ['--bg', '--fg', '--surface', '--border', '--accent']) {
      const expected = token(indexCss, name);
      expect(expected).toBeTruthy();
      expect(token(style, name)).toBe(expected);
    }
  });
});

// Runs the boot script in jsdom (tests only). In jsdom `window.parent` is the
// window itself, so `parent.postMessage` is spied and the run message is sent
// as a MessageEvent whose source is this window.
describe('boot script behaviour', () => {
  const originalConsole = { ...console };
  let reports: Array<Record<string, unknown>>;
  let added: Array<[string, EventListenerOrEventListenerObject, unknown]>;

  function boot() {
    const doc = new DOMParser().parseFromString(frameDocument(), 'text/html');
    const text = doc.querySelector('script')?.textContent ?? '';
    reports = [];
    vi.spyOn(window, 'postMessage').mockImplementation(((message: unknown) => {
      reports.push(message as Record<string, unknown>);
    }) as typeof window.postMessage);
    // Remember each listener the boot adds, so afterEach can remove it.
    added = [];
    const add = window.addEventListener.bind(window);
    vi.spyOn(window, 'addEventListener').mockImplementation(((type: string, fn: EventListenerOrEventListenerObject, opts?: unknown) => {
      added.push([type, fn, opts]);
      add(type, fn, opts as boolean);
    }) as typeof window.addEventListener);
    new Function(text)();
  }

  function run(script: string, runId = 'r1') {
    window.dispatchEvent(
      new MessageEvent('message', { data: { source: 'r4r-sandbox', type: 'run', runId, script }, source: window }),
    );
  }

  afterEach(() => {
    for (const [type, fn, opts] of added) {
      window.removeEventListener(type, fn, opts as boolean);
      document.removeEventListener(type, fn, opts as boolean);
    }
    Object.assign(console, originalConsole);
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('bridges console output with a 2,000-character cut', () => {
    boot();
    console.log('a', 1, { b: 2 }, function named() {});
    console.warn('x'.repeat(2500));
    expect(reports[0]).toMatchObject({ type: 'console', level: 'log', text: 'a 1 {"b":2} [function named]' });
    expect(reports[1]).toMatchObject({ type: 'console', level: 'warn' });
    expect((reports[1].text as string).length).toBe(2000);
  });

  it('runs only the first run message, through a script element', () => {
    boot();
    // jsdom does not execute appended scripts, so check the element itself.
    run('void 1');
    run('void 2');
    const scripts = [...document.body.querySelectorAll('script')];
    expect(scripts.map((el) => el.textContent)).toEqual(['void 1']);
  });

  it('ignores a run message from another source', () => {
    boot();
    window.dispatchEvent(
      new MessageEvent('message', { data: { source: 'r4r-sandbox', type: 'run', runId: 'r1', script: 'window.bad = 1' }, source: null }),
    );
    expect(document.body.querySelectorAll('script')).toHaveLength(0);
  });

  it('cancels link clicks with the warn line', () => {
    boot();
    document.body.innerHTML = '<a href="https://x.invalid/">go</a>';
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    document.querySelector('a')?.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect(reports.at(-1)).toMatchObject({ type: 'console', level: 'warn', text: 'Links are turned off in the sandbox.' });
  });

  it('reports errors from the window', () => {
    boot();
    window.dispatchEvent(new ErrorEvent('error', { message: 'boom' }));
    expect(reports.at(-1)).toMatchObject({ type: 'error', message: 'boom' });
  });
});
