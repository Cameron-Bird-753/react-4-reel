// @ts-expect-error -- @types/node is not a frontend dependency; this test only
// uses readFileSync as the fallback below (same as theme.test.ts: Vitest stubs
// CSS imports, so the `?raw` text is empty).
import { readFileSync } from 'node:fs';
// @ts-expect-error -- same reason: no @types/node.
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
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
