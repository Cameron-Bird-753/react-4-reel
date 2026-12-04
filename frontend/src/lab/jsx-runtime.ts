// Lab JSX runtime (docs/architecture/engine-spec.md section 5).
//
// Vite resolves `react/jsx-runtime` and `react/jsx-dev-runtime` to this module
// for demo files only (the inline plugin in `vite.config.ts`). For now it
// passes every call through to React unchanged, so the redirect can be tested
// on its own; the component wrapper is added in a later step.

import type { Key, ReactElement } from 'react';
import { Fragment, jsx as reactJsx, jsxs as reactJsxs } from 'react/jsx-runtime';
import type { JSXSource } from 'react/jsx-dev-runtime';
import { jsxDEV as reactJsxDEV } from 'react/jsx-dev-runtime';

export { Fragment };

// Demo files are the only files whose JSX goes through this runtime
// (engine-spec section 1): the named `.good`/`.bad`/`.demo` variants under
// `src/lessons/` and `src/fieldguide/entries/`, plus every non-test `.tsx`
// fixture. Ids arrive with a `?query` and sometimes with Windows separators;
// both are normalised here.
export function isDemoFile(id: string): boolean {
  const path = id.split('?')[0].replace(/\\/g, '/');
  const file = path.slice(path.lastIndexOf('/') + 1);
  if (!file.endsWith('.tsx') || /\.(?:test|spec)\.tsx$/.test(file)) {
    return false;
  }
  if (/(^|\/)src\/lessons\/__fixtures__\//.test(path)) {
    return true;
  }
  const inLesson = /(^|\/)src\/lessons\//.test(path);
  const inFieldGuideEntry = /(^|\/)src\/fieldguide\/entries\//.test(path);
  return (inLesson || inFieldGuideEntry) && /\.(?:good|bad|demo)\.tsx$/.test(file);
}

// Test-only counter proving which runtime served a fixture's JSX. It is not
// part of the app API.
let jsxCallCount = 0;

export function getLabJsxCallCount(): number {
  return jsxCallCount;
}

export function jsx(type: React.ElementType, props: unknown, key?: Key): ReactElement {
  jsxCallCount += 1;
  return reactJsx(type, props, key);
}

export function jsxs(type: React.ElementType, props: unknown, key?: Key): ReactElement {
  jsxCallCount += 1;
  return reactJsxs(type, props, key);
}

export function jsxDEV(
  type: React.ElementType,
  props: unknown,
  key: Key | undefined,
  isStatic: boolean,
  source?: JSXSource,
  self?: unknown,
): ReactElement {
  jsxCallCount += 1;
  return reactJsxDEV(type, props, key, isStatic, source, self);
}
