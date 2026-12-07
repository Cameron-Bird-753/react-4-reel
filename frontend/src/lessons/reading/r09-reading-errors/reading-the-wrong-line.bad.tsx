// Lesson r09, Bad variant: read a stack from the bottom up, or only its last
// line (docs/architecture/lessons-m11-spec.md section r09). Each reading ends
// in a frame that belongs to React or to a minified production bundle - the
// library-frame dead end - and the useful first frame is shown beside it. The
// error text is a fixture in fixtures.ts, never imported as code. Typed
// TypeScript: no `any`.
import type { CSSProperties } from 'react';
import { WRONG_READINGS } from './fixtures';

const FRAME_STYLE: CSSProperties = {
  display: 'block',
  padding: '0.5rem 0.6rem',
  margin: '0.4rem 0',
  background: '#fef2f2',
  border: '1px solid #fca5a5',
  fontFamily: 'monospace',
  fontSize: '0.8rem',
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
};

const RIGHT_STYLE: CSSProperties = {
  display: 'block',
  padding: '0.5rem 0.6rem',
  margin: '0.4rem 0',
  background: '#ecfdf5',
  border: '1px solid #6ee7b7',
  fontSize: '0.85rem',
};

export function ReadingTheWrongLine() {
  return (
    <div>
      <h2>A stack read from the bottom</h2>
      <p>
        These are the same errors again, read in the two quickest wrong ways: start at
        the last line, or take only the last line and stop. Each reading lands in code
        the reader did not write, so the fix never appears.
      </p>

      <section aria-label="The library-frame dead end">
        <h3>The library-frame dead end</h3>
        <p>
          The bottom of a stack is the oldest call, usually the library that called your
          code, and the last line of a minified error is a bundle. Reading from there
          names react-dom.development.js or react-dom.production.min.js - library
          internals - and none of those lines can be fixed in this project.
        </p>
        <ol>
          {WRONG_READINGS.map((reading) => (
            <li key={reading.id}>
              <h4>{reading.title}</h4>
              <p>{reading.startingPoint}</p>
              <p style={FRAME_STYLE}>
                <strong>Dead end:</strong> {reading.deadEnd}
              </p>
              <p style={RIGHT_STYLE}>
                <strong>Right frame:</strong> {reading.rightFrame}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
