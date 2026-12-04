import { expect, it } from 'vitest';
import type { DiffRow } from './lineDiff';
import { diffMarks, lineDiff } from './lineDiff';

function kinds(rows: DiffRow[]): string[] {
  return rows.map((row) => row.kind);
}

it('reports identical texts as unchanged lines', () => {
  const rows = lineDiff('a\nb\nc', 'a\nb\nc');

  expect(kinds(rows)).toEqual(['same', 'same', 'same']);
  expect(diffMarks('a\nb\nc', 'a\nb\nc').size).toBe(0);
});

it('marks a replaced line as changed, keeping both texts', () => {
  const rows = lineDiff('const a = 1;\nconst b = 2;\nconst c = 3;', 'const a = 1;\nconst b = 20;\nconst c = 3;');

  expect(kinds(rows)).toEqual(['same', 'changed', 'same']);
  expect(rows[1]).toEqual({ kind: 'changed', line: 'const b = 20;', before: 'const b = 2;' });
  expect([...diffMarks('const a = 1;\nconst b = 2;\nconst c = 3;', 'const a = 1;\nconst b = 20;\nconst c = 3;')]).toEqual([
    [2, '~'],
  ]);
});

it('marks a line only in the second text as added', () => {
  const rows = lineDiff('a\nc', 'a\nb\nc');

  expect(kinds(rows)).toEqual(['same', 'added', 'same']);
  expect(rows[1]).toEqual({ kind: 'added', line: 'b' });
  expect([...diffMarks('a\nc', 'a\nb\nc')]).toEqual([[2, '+']]);
});

it('reports a line only in the first text as removed without a mark', () => {
  const rows = lineDiff('a\nb\nc', 'a\nc');

  expect(kinds(rows)).toEqual(['same', 'removed', 'same']);
  expect(rows[1]).toEqual({ kind: 'removed', line: 'b' });
  expect(diffMarks('a\nb\nc', 'a\nc').size).toBe(0);
});

it('marks the differing lines of a bad variant against the good one', () => {
  const good = [
    'import { useEffect } from "react";',
    'export function Clock() {',
    '  useEffect(() => {',
    '    const id = setInterval(tick, 1000);',
    '    return () => clearInterval(id);',
    '  });',
    '}',
  ].join('\n');
  const bad = [
    'import { useEffect } from "react";',
    'export function Clock() {',
    '  useEffect(() => {',
    '    setInterval(tick, 1000);',
    '  });',
    '}',
  ].join('\n');

  const marks = diffMarks(good, bad);

  // The removed cleanup return line is not shown; line 4 replaces the good
  // line 4 (it lost `const id =`), and the lines after it stay the same.
  expect(marks.get(4)).toBe('~');
  expect(marks.get(5)).toBeUndefined();
  expect(marks.get(1)).toBeUndefined();
  expect(marks.size).toBe(1);
});
