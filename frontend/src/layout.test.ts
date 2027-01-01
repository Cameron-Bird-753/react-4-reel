// Guards the wide lesson layout (task r4r-1102): the app uses the whole
// window, the code and demo columns are 60/40, and long code lines wrap with
// their highlight note on its own row (usability-spec section 1).
//
// The stylesheets are imported with Vite's `?raw` query, the same way
// theme.test.ts does it. Vitest stubs CSS imports, so `cssText` falls back to
// reading the file from disk and the checks run on the real stylesheet.
//
// These are text checks on the CSS rules, not a browser layout test: they
// catch a rule that is removed or changed back, but only the fixed values
// below (e.g. `flex: 1 1 0`) keep a long line on its number's row.

import { expect, it } from 'vitest';
import engineCssRaw from './engine/engine.css?raw';
import fieldguideCssRaw from './fieldguide/fieldguide.css?raw';
import indexCssRaw from './index.css?raw';
import panelsCssRaw from './panels/panels.css?raw';

// Node built-ins are not a frontend dependency, so `@types/node` is absent.
// Load fs through the running Node (the repo requires Node 24) instead of a
// typed import, so this test needs no ts-expect-error that would break if
// @types/node were ever added.
type FsModule = { readFileSync: (path: URL, encoding: 'utf8') => string };
const fs = (
  globalThis as unknown as {
    process?: { getBuiltinModule?: (id: string) => unknown };
  }
).process?.getBuiltinModule?.('fs') as FsModule | undefined;

function cssText(raw: string, fileUrl: string): string {
  const text = raw || fs?.readFileSync(new URL(fileUrl, import.meta.url), 'utf8');
  if (text === undefined) {
    throw new Error(`cannot read ${fileUrl}`);
  }
  return text;
}

const indexCss = cssText(indexCssRaw, './index.css');
const engineCss = cssText(engineCssRaw, './engine/engine.css');
const panelsCss = cssText(panelsCssRaw, './panels/panels.css');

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

  const content = blockFor(engineCss, '.code-line-content');
  expect(content).toMatch(/white-space:\s*pre-wrap/);
  expect(content).toMatch(/overflow-wrap:\s*anywhere/);
  expect(content).toMatch(/min-width:\s*0/);
  // A zero basis (not auto) keeps a long line on the number's flex row; with
  // auto the item's max-content width would move it to its own row.
  expect(content).toMatch(/flex:\s*1 1 0(?:%|;)/);
});

it('wraps long links in a how-to-confirm step', () => {
  const css = cssText(fieldguideCssRaw, './fieldguide/fieldguide.css');
  expect(blockFor(css, '.entry-confirm')).toMatch(/overflow-wrap:\s*anywhere/);
});

it('wraps the long source links of a lesson', () => {
  expect(blockFor(engineCss, '.version-sources')).toMatch(/overflow-wrap:\s*anywhere/);
});

it('wraps long code in a how-to-spot-it step', () => {
  expect(blockFor(engineCss, '.spot-it')).toMatch(/overflow-wrap:\s*anywhere/);
});

it('puts the highlight note on its own row under its line', () => {
  expect(blockFor(engineCss, '.code-line')).toMatch(/flex-wrap:\s*wrap/);

  const note = blockFor(engineCss, '.code-highlight-note');
  expect(note).not.toContain('margin-left: auto');
  expect(note).toMatch(/order:\s*1/);
  expect(note).toMatch(/flex:\s*0 0 100%/);
  expect(note).toMatch(/padding-left:\s*calc\(2\.5rem \+ 0\.75rem\)/);
});

it('keeps long demo code inside the demo column', () => {
  expect(blockFor(panelsCss, '.demo-stage')).toMatch(/min-width:\s*0;/);
  expect(blockFor(panelsCss, '.demo-canvas pre')).toMatch(/white-space:\s*pre-wrap;/);
});
