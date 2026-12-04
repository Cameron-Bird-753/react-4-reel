// Code viewer for the lesson page (docs/architecture/engine-spec.md section
// 10): shows a variant's source with `@lab/react` rewritten to `react` (same
// line count), Prism syntax highlighting with line numbers, highlight ranges
// with their note as text, and optional text marks for the "Diff vs Good"
// toggle. Colour is never the only signal: notes and `+`/`~` are text.

import { Highlight, themes } from 'prism-react-renderer';
import type { DiffMark } from './lineDiff';
import './engine.css';

// The demo sources import the traced hooks from `@lab/react`; the learner
// should read plain React. Replacing the specifier keeps the line count.
export function rewriteForDisplay(source: string): string {
  return source.replaceAll('@lab/react', 'react');
}

export type CodeViewerProps = {
  code: string;
  highlights?: { lines: [number, number]; note: string }[];
  diffMarks?: ReadonlyMap<number, DiffMark>;
  label?: string;
};

// The note is shown once, on the first line of its range, so a multi-line
// highlight does not repeat the same sentence on every line.
function noteForLine(
  highlights: CodeViewerProps['highlights'],
  lineNumber: number,
): string | undefined {
  if (!highlights) {
    return undefined;
  }
  for (const highlight of highlights) {
    const [start, end] = highlight.lines;
    if (lineNumber === start && lineNumber <= end) {
      return highlight.note;
    }
  }
  return undefined;
}

function isHighlighted(highlights: CodeViewerProps['highlights'], lineNumber: number): boolean {
  if (!highlights) {
    return false;
  }
  return highlights.some(({ lines: [start, end] }) => lineNumber >= start && lineNumber <= end);
}

export function CodeViewer({ code, highlights, diffMarks, label = 'Code' }: CodeViewerProps) {
  const displayCode = rewriteForDisplay(code);

  return (
    <div className="code-viewer" role="group" aria-label={label}>
      <Highlight code={displayCode} language="tsx" theme={themes.vsDark}>
        {({ className, style, tokens, getLineProps, getTokenProps }) => (
          <pre className={`${className} code-pre`} style={style}>
            <code>
              {tokens.map((line, lineIndex) => {
                const lineNumber = lineIndex + 1;
                const highlighted = isHighlighted(highlights, lineNumber);
                const note = noteForLine(highlights, lineNumber);
                const mark = diffMarks?.get(lineNumber);
                const diffKind = mark === '+' ? 'added' : mark === '~' ? 'changed' : undefined;

                return (
                  <div
                    key={lineIndex}
                    {...getLineProps({ line })}
                    className={`code-line${highlighted ? ' highlighted' : ''}${
                      diffKind ? ' diff-marked' : ''
                    }`}
                    data-line={lineNumber}
                    data-diff={diffKind}
                  >
                    <span className="code-line-number" aria-hidden="true">
                      {lineNumber}
                    </span>
                    <span className="code-line-content">
                      {line.map((token, tokenIndex) => (
                        <span key={tokenIndex} {...getTokenProps({ token })} />
                      ))}
                    </span>
                    {note && <span className="code-highlight-note">{note}</span>}
                    {mark && (
                      <span
                        className="code-diff-mark"
                        aria-label={diffKind === 'added' ? 'added line' : 'changed line'}
                      >
                        {mark}
                      </span>
                    )}
                  </div>
                );
              })}
            </code>
          </pre>
        )}
      </Highlight>
    </div>
  );
}
