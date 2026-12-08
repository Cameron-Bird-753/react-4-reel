import { cleanup, render, screen } from '@testing-library/react';
import { themes } from 'prism-react-renderer';
import { afterEach, expect, it } from 'vitest';
import { CodeViewer, rewriteForDisplay } from './CodeViewer';
import { diffMarks } from './lineDiff';

afterEach(cleanup);

const source = [
  "import { useEffect, useState } from '@lab/react';",
  '',
  'export function Clock() {',
  '  const [count, setCount] = useState(0);',
  '  return <p>{count}</p>;',
  '}',
].join('\n');

it('rewrites @lab/react to react and keeps the line count', () => {
  render(<CodeViewer code={source} />);

  const text = document.querySelector('.code-viewer')?.textContent ?? '';
  expect(text).toContain("from 'react'");
  expect(text).not.toContain('@lab/react');
  expect(rewriteForDisplay(source).split('\n')).toHaveLength(source.split('\n').length);
  expect(document.querySelectorAll('.code-line')).toHaveLength(source.split('\n').length);
});

it('shows highlight ranges with their note as text', () => {
  render(
    <CodeViewer
      code={source}
      highlights={[{ lines: [3, 4], note: 'the effect runs after every render' }]}
    />,
  );

  const lines = document.querySelectorAll('.code-line');
  expect(lines[2].classList.contains('highlighted')).toBe(true);
  expect(lines[3].classList.contains('highlighted')).toBe(true);
  expect(lines[1].classList.contains('highlighted')).toBe(false);

  // The note is shown once, on the first line of its range.
  const note = screen.getByText('the effect runs after every render');
  expect(note.closest('.code-line')).toBe(lines[2]);
  expect(lines[3].textContent).not.toContain('the effect runs after every render');
});

it('shows added and changed diff lines with a text mark', () => {
  const before = 'const a = 1;\nconst b = 2;\nconst c = 3;';
  const after = 'const a = 1;\nconst b = 20;\nconst c = 3;\nconst d = 4;';

  render(<CodeViewer code={after} diffMarks={diffMarks(before, after)} />);

  const changed = document.querySelectorAll('[data-diff="changed"]');
  expect(changed).toHaveLength(1);
  expect(changed[0].textContent).toContain('~');
  expect(changed[0].textContent).toContain('const b = 20;');

  const added = document.querySelectorAll('[data-diff="added"]');
  expect(added).toHaveLength(1);
  expect(added[0].textContent).toContain('+');
  expect(added[0].textContent).toContain('const d = 4;');

  // The mark is text with an accessible name, not colour only.
  expect(screen.getByLabelText('changed line')).toBeDefined();
  expect(screen.getByLabelText('added line')).toBeDefined();
});

it('renders the code on the dark Prism theme background', () => {
  render(<CodeViewer code={source} />);

  const pre = document.querySelector('pre');
  expect(pre).not.toBeNull();

  // Same browser normalisation for the expected value and the rendered one;
  // the background comes from the theme object, never from a literal.
  const expected = themes.vsDark.plain.backgroundColor ?? '';
  const probe = document.createElement('span');
  probe.style.backgroundColor = expected;
  expect(expected).not.toBe('');
  expect(pre!.style.backgroundColor).toBe(probe.style.backgroundColor);
});
