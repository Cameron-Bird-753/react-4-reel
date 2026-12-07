// Lesson r08, Good variant: review a small Chat diff by behaviour
// (docs/architecture/lessons-m11-spec.md section r08). The viewer marks the
// lines each question points at (new effect, new state, key change, new
// dependency) and shows the short review with three comments. The diff is
// fixture text in fixtures.ts, never imported as code. Typed TypeScript: typed
// props and state, no `any`, no assertion.
import { useState } from '@lab/react';
import type { CSSProperties } from 'react';
import { GOOD_CHAT_DIFF, GOOD_CUES, GOOD_REVIEW_COMMENTS } from './fixtures';
import type { DiffCue } from './fixtures';

const DIFF_LINES = GOOD_CHAT_DIFF.split('\n');

type LineKind = 'file' | 'hunk' | 'add' | 'remove' | 'context';

// A unified diff line's kind, from its own prefix; the file headers start with
// `---`/`+++` and are checked before the add and remove prefixes.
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

const KIND_COLORS: Record<LineKind, string> = {
  file: '#374151',
  hunk: '#6b21a8',
  add: '#166534',
  remove: '#991b1b',
  context: '#1f2937',
};

function lineStyle(kind: LineKind, marked: boolean): CSSProperties {
  const base: CSSProperties = {
    display: 'block',
    padding: '0 0.4rem',
    fontFamily: 'monospace',
    fontSize: '0.8rem',
    whiteSpace: 'pre-wrap',
    color: KIND_COLORS[kind],
  };
  return marked
    ? { ...base, background: '#fde68a', outline: '2px solid #b45309' }
    : base;
}

function isMarked(cue: DiffCue, lineNumber: number): boolean {
  return cue.ranges.some(
    ([start, end]) => lineNumber >= start && lineNumber <= end,
  );
}

export function DiffReview() {
  const [activeId, setActiveId] = useState(GOOD_CUES[0].id);

  const activeCue: DiffCue =
    GOOD_CUES.find((cue) => cue.id === activeId) ?? GOOD_CUES[0];

  return (
    <div>
      <h2>Read the diff by behaviour</h2>
      <p>
        A Chat change arrives as one unified diff. Pick a question and the lines that
        answer it are marked. The review below records three comments about what the
        change does, not about how the code is formatted.
      </p>

      <section aria-label="Diff questions">
        <h3>What to look for</h3>
        <ul>
          {GOOD_CUES.map((cue) => (
            <li key={cue.id}>
              <button
                type="button"
                aria-pressed={cue.id === activeId}
                onClick={() => setActiveId(cue.id)}
              >
                {cue.question}
              </button>
            </li>
          ))}
        </ul>
        <p aria-live="polite">{activeCue.note}</p>
      </section>

      <section aria-label="Unified diff">
        <h3>The diff</h3>
        <ol aria-label="Unified diff">
          {DIFF_LINES.map((line, index) => {
            const kind = lineKind(line);
            const marked = isMarked(activeCue, index + 1);
            return (
              <li
                key={index}
                style={lineStyle(kind, marked)}
                data-kind={kind}
                data-marked={marked ? 'true' : undefined}
              >
                <code>{line === '' ? ' ' : line}</code>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-label="Review comments">
        <h3>Review comments</h3>
        <p>The review records three comments, one per thing it checked.</p>
        <ol>
          {GOOD_REVIEW_COMMENTS.map((comment) => (
            <li key={comment.id}>
              <h4>{comment.where}</h4>
              <p>{comment.comment}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
