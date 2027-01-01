// Lesson r08, Bad variant: a diff that looks harmless
// (docs/architecture/lessons-m11-spec.md section r08). It reads as a rename and
// a refactor, but it hides an interval with no cleanup and a key changed to the
// list index. "Show what changed in behaviour" reveals the two changes. The
// diff is fixture text in fixtures.ts, never imported as code. Typed TypeScript:
// typed state, no `any`.
import { useState } from '@lab/react';
import type { CSSProperties } from 'react';
import { HARMLESS_LOOKING_DIFF, HIDDEN_CHANGES } from './fixtures';

const DIFF_LINES = HARMLESS_LOOKING_DIFF.split('\n');

type LineKind = 'file' | 'hunk' | 'add' | 'remove' | 'context';

function lineKind(line: string): LineKind {
  if (
    line.startsWith('diff ') ||
    line.startsWith('index ') ||
    line.startsWith('--- ') ||
    line.startsWith('+++ ')
  ) {
    return 'file';
  }
  if (line.startsWith('@@')) {
    return 'hunk';
  }
  if (line.startsWith('+')) {
    return 'add';
  }
  if (line.startsWith('-')) {
    return 'remove';
  }
  return 'context';
}

const KIND_STYLES: Record<LineKind, CSSProperties> = {
  file: { color: '#374151' },
  hunk: { color: '#6b21a8' },
  add: { color: '#166534' },
  remove: { color: '#991b1b' },
  context: { color: '#1f2937' },
};

function lineStyle(kind: LineKind): CSSProperties {
  return {
    display: 'block',
    padding: '0 0.4rem',
    fontFamily: 'monospace',
    fontSize: '0.8rem',
    whiteSpace: 'pre-wrap',
    ...KIND_STYLES[kind],
  };
}

export function LooksFineDiff() {
  const [revealed, setRevealed] = useState(false);

  return (
    <div>
      <h2>A diff that looks fine</h2>
      <p>
        This pull request renames MessageList to ChatMessageList, renames MessageRow to
        ChatRow and adds one small hook. Nothing here looks dangerous. Read the diff,
        then ask what it changes in behaviour, and who still imports MessageList.
      </p>

      <section aria-label="Unified diff">
        <h3>The diff</h3>
        <ol aria-label="Unified diff">
          {DIFF_LINES.map((line, index) => (
            <li
              key={index}
              style={lineStyle(lineKind(line))}
              data-kind={lineKind(line)}
            >
              <code>{line === '' ? ' ' : line}</code>
            </li>
          ))}
        </ol>
      </section>

      <section aria-label="Review">
        <h3>The review</h3>
        <p>
          The summary says &quot;rename and refactor, no behaviour change&quot;. The diff
          is long enough that a rename reads as noise.
        </p>
        <button
          type="button"
          aria-expanded={revealed}
          onClick={() => setRevealed((current) => !current)}
        >
          {revealed ? 'Hide the behaviour changes' : 'Show what changed in behaviour'}
        </button>

        {revealed && (
          <section aria-label="Hidden behaviour changes">
            <h3>Two changes in behaviour</h3>
            <ol>
              {HIDDEN_CHANGES.map((change) => (
                <li key={change.id}>
                  <h4>{change.title}</h4>
                  <p>{change.detail}</p>
                </li>
              ))}
            </ol>
          </section>
        )}
      </section>
    </div>
  );
}
