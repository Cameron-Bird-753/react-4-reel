// Guards the wide lesson layout (task r4r-1102): the app uses the whole
// window, the code and demo columns are 60/40, and long code lines wrap with
// their highlight note on its own row (usability-spec section 1).
//
// The stylesheets are imported with Vite's `?raw` query, the same way
// theme.test.ts does it. Vitest stubs CSS imports, so `cssText` falls back to
// reading the file from disk and the checks run on the real stylesheet.
//
// @ts-expect-error -- @types/node is not a frontend dependency; this test only
// uses readFileSync as the Vitest fallback below.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import engineCssRaw from './engine/engine.css?raw';
import indexCssRaw from './index.css?raw';

function cssText(raw: string, fileUrl: string): string {
  return raw || readFileSync(new URL(fileUrl, import.meta.url), 'utf8');
}

const indexCss = cssText(indexCssRaw, './index.css');
const engineCss = cssText(engineCssRaw, './engine/engine.css');

// The body of a rule, matched from its selector to the first closing brace
// (these rules have no nested blocks).
function blockFor(css: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = css.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`));
  if (!match) {
    throw new Error(`missing rule ${selector}`);
  }
  return match[1];
}

// The body of a media query, with any nested rules inside it.
function mediaBlockFor(css: string, query: string): string {
  const start = css.indexOf(query);
  if (start === -1) {
    throw new Error(`missing media query ${query}`);
  }
  const open = css.indexOf('{', start);
  let depth = 0;
  for (let i = open; i < css.length; i += 1) {
    if (css[i] === '{') depth += 1;
    if (css[i] === '}') {
      depth -= 1;
      if (depth === 0) {
        return css.slice(open + 1, i);
      }
    }
  }
  throw new Error(`unclosed media query ${query}`);
}

it('uses the full window width for the app', () => {
  const app = blockFor(indexCss, '.app');
  expect(app).toMatch(/width:\s*100%/);
  expect(app).toMatch(/box-sizing:\s*border-box/);
  expect(indexCss).not.toContain('80vw');
});

it('gives the code 60% and the demo 40%, stacked below 60rem', () => {
  const variantView = blockFor(engineCss, '.variant-view');
  expect(variantView).toContain('minmax(0, 6fr)');
  expect(variantView).toContain('minmax(0, 4fr)');
  expect(variantView).not.toContain('7fr');
  expect(variantView).not.toContain('3fr');

  const narrow = mediaBlockFor(engineCss, '@media (max-width: 60rem)');
  expect(blockFor(narrow, '.variant-view')).toContain('minmax(0, 1fr)');
});

it('wraps long code lines instead of scrolling sideways', () => {
  const pre = blockFor(engineCss, '.code-pre');
  expect(pre).not.toContain('max-content');
  expect(engineCss).not.toContain('max-content');

  const content = blockFor(engineCss, '.code-line-content');
  expect(content).toMatch(/white-space:\s*pre-wrap/);
  expect(content).toMatch(/overflow-wrap:\s*anywhere/);
  expect(content).toMatch(/min-width:\s*0/);
});

it('puts the highlight note on its own row under its line', () => {
  expect(blockFor(engineCss, '.code-line')).toMatch(/flex-wrap:\s*wrap/);

  const note = blockFor(engineCss, '.code-highlight-note');
  expect(note).not.toContain('margin-left: auto');
  expect(note).toMatch(/order:\s*1/);
  expect(note).toMatch(/flex:\s*0 0 100%/);
  expect(note).toMatch(/padding-left:\s*calc\(2\.5rem \+ 0\.75rem\)/);
});
