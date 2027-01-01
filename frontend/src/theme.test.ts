// Guards the dark theme contract: one token block in index.css, no colour
// literals anywhere else, and a dark color-scheme so native controls follow
// (task r4r-1014).
//
// The four stylesheets are imported with Vite's `?raw` query, the same way
// lab/jsx-runtime.test.tsx reads vite.config.ts. Vitest stubs CSS imports
// (test.css is off and the task keeps vite.config.ts out of scope), so a CSS
// `?raw` import comes back empty here; `cssText` then reads the same file
// from disk, so the check runs on the real stylesheet either way.

// @ts-expect-error -- @types/node is not a frontend dependency; this test only
// uses readFileSync as the Vitest fallback below.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import fieldguideCssRaw from './fieldguide/fieldguide.css?raw';
import engineCssRaw from './engine/engine.css?raw';
import indexCssRaw from './index.css?raw';
import panelsCssRaw from './panels/panels.css?raw';
import visualsCssRaw from './visuals/visuals.css?raw';

// Hex colours and rgb()/rgba() functions; named colours and `transparent`
// carry no literal to replace and are left alone.
const COLOUR_LITERAL = /#[0-9a-fA-F]{3,8}\b|\brgba?\(/g;

function cssText(raw: string, fileUrl: string): string {
  return raw || readFileSync(new URL(fileUrl, import.meta.url), 'utf8');
}

function literalsIn(css: string): string[] {
  return [...css.matchAll(COLOUR_LITERAL)].map((match) => match[0]);
}

// The :root block is the one place literals are allowed. It has no nested
// braces, so the first `}` after it closes it.
function outsideRootBlock(css: string): string {
  const start = css.indexOf(':root');
  if (start === -1) {
    return css;
  }
  const open = css.indexOf('{', start);
  const close = css.indexOf('}', open);
  if (open === -1 || close === -1) {
    return css;
  }
  return css.slice(0, start) + css.slice(close + 1);
}

const indexCss = cssText(indexCssRaw, './index.css');
const engineCss = cssText(engineCssRaw, './engine/engine.css');
const panelsCss = cssText(panelsCssRaw, './panels/panels.css');
const visualsCss = cssText(visualsCssRaw, './visuals/visuals.css');
const fieldguideCss = cssText(fieldguideCssRaw, './fieldguide/fieldguide.css');

it('sets color-scheme: dark so native controls follow the theme', () => {
  expect(indexCss).toMatch(/color-scheme:\s*dark\b/);
});

it('keeps every colour literal inside the :root token block', () => {
  expect(literalsIn(outsideRootBlock(indexCss))).toEqual([]);
});

it('uses only tokens in the other CSS files', () => {
  const files: [string, string][] = [
    ['engine.css', engineCss],
    ['panels.css', panelsCss],
    ['fieldguide.css', fieldguideCss],
    ['visuals.css', visualsCss],
  ];
  for (const [name, css] of files) {
    expect(literalsIn(css), name).toEqual([]);
  }
});
