// The two SearchBox files of lesson r12 are text. This test compiles that text
// and runs it, so the findings about old answers and failed searches are true
// for the code the learner reads.
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';
import type { ComponentType } from 'react';
import * as jsxRuntime from 'react/jsx-runtime';
import ts from 'typescript';
import { afterEach, expect, it, vi } from 'vitest';
import { REVIEWED_FILES, REVIEW_FINDINGS, SEEDED_FILES } from './fixtures';
import type { FixtureFile } from './fixtures';

function searchBoxOf(files: readonly FixtureFile[]): ComponentType {
  const file = files.find((each) => each.path === 'src/shop/SearchBox.tsx');
  const { outputText } = ts.transpileModule(file?.content ?? '', {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const modules: Record<string, unknown> = { react: React, 'react/jsx-runtime': jsxRuntime };
  const exports: { SearchBox?: ComponentType } = {};
  new Function('require', 'exports', outputText)((id: string) => modules[id], exports);
  if (!exports.SearchBox) {
    throw new Error('SearchBox was not exported');
  }
  return exports.SearchBox;
}

// Every request waits until the test answers it, in any order.
function open(files: readonly FixtureFile[]) {
  const waiting = new Map<string, { answer: (names: string[]) => Promise<void>; fail: () => Promise<void> }>();
  vi.stubGlobal('fetch', (url: string) =>
    new Promise((resolve, reject) => {
      waiting.set(decodeURIComponent(url.split('q=')[1]), {
        answer: (names) =>
          act(async () => resolve({ ok: true, json: () => Promise.resolve(names.map((name) => ({ id: name, name }))) })),
        fail: () => act(async () => reject(new Error('no network'))),
      });
    }),
  );
  const SearchBox = searchBoxOf(files);
  render(<SearchBox />);
  return {
    type: (value: string) => fireEvent.change(screen.getByLabelText('Search products'), { target: { value } }),
    request: (query: string) => {
      const found = waiting.get(query);
      if (!found) throw new Error(`no request for ${query}`);
      return found;
    },
  };
}

const shown = () => screen.queryAllByRole('listitem').map((item) => item.textContent);

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it.each([['reviewed', REVIEWED_FILES], ['seeded', SEEDED_FILES]] as const)(
  'the %s box says when a search failed, and only for that word',
  async (_name, files) => {
    const box = open(files);
    box.type('ink');
    await box.request('ink').fail();
    expect(screen.getByRole('alert').textContent).toBe('The search failed. Please try again.');
    expect(shown()).toEqual([]);

    box.type('quill');
    expect(screen.queryByRole('alert')).toBeNull();
    await box.request('quill').answer(['Quill']);
    expect(shown()).toEqual(['Quill']);

    // The same word again, and now it works.
    box.type('ink');
    expect(screen.queryByRole('alert')).toBeNull();
    await box.request('ink').answer(['Ink']);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(shown()).toEqual(['Ink']);

    box.type('');
    expect(shown()).toEqual([]);
  },
);

it('an old answer, or an old failure, changes only the seeded box', async () => {
  for (const [files, afterAnswer, afterFailure] of [
    [REVIEWED_FILES, ['Quill'], ['Quill']],
    [SEEDED_FILES, ['Ink'], []],
  ] as const) {
    let box = open(files);
    box.type('ink');
    box.type('quill');
    await box.request('quill').answer(['Quill']);
    await box.request('ink').answer(['Ink']);
    expect(shown()).toEqual(afterAnswer);
    cleanup();

    box = open(files);
    box.type('ink');
    box.type('quill');
    await box.request('quill').answer(['Quill']);
    await box.request('ink').fail();
    expect(shown()).toEqual(afterFailure);
    expect(screen.queryByRole('alert')).toBeNull();
    cleanup();
  }
  expect(REVIEW_FINDINGS.find((each) => each.id === 'stale-search-response')?.symptom).toMatch(/fails/);
});
