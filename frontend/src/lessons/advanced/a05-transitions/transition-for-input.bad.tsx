// Lesson a05, Bad variant "transition for the input": the input's own state is
// updated inside a transition (docs/architecture/lessons-m15-spec.md section
// a05; docs/architecture/lesson-spec.md sections 2 and 5). The keystroke count
// is urgent, but the text in the box waits for the transition, so characters
// appear late or in a batch and the box falls behind the keys. A transition is
// for work that may wait, not for the value the user is typing.
// Typed TypeScript: typed props, no `any`.
import { useMemo, useRef, useState, useTransition } from '@lab/react';
import { buildChartRows } from './chart-work';

export function TransitionForInput() {
  const [text, setText] = useState('');
  // Urgent: counts the keystrokes the browser has already delivered.
  const [keystrokes, setKeystrokes] = useState(0);
  const [isPending, startTransition] = useTransition();
  const renders = useRef(0);
  renders.current += 1;

  // The chart is built from the transition's text, so it runs in the
  // background; that part is fine. The mistake is that the input text itself
  // is in the same non-urgent update.
  const rows = useMemo(() => buildChartRows(text, 'latency'), [text]);

  return (
    <div>
      <h3>Ops Dashboard: the filter box updated inside a transition</h3>
      <p>
        Type quickly in the filter. The keystroke count moves at once, but the
        text in the box waits for the transition: characters appear late, or two
        arrive together, and the box shows less text than the count says. With a
        slow chart the waiting is easy to see; the same lag happens in a small
        demo, just for a shorter time.
      </p>
      <label>
        Filter chart rows
        <input
          type="search"
          value={text}
          onChange={(event) => {
            const next = event.currentTarget.value;
            // The bug: a keystroke's own state update goes into a transition.
            setKeystrokes((value) => value + 1);
            startTransition(() => {
              setText(next);
            });
          }}
        />
      </label>
      <p>{`Keystrokes delivered: ${keystrokes}`}</p>
      <p>{`Text in the box: ${text === '' ? '(empty)' : text}`}</p>
      <p role="status">{isPending ? 'Input updating...' : 'Input up to date'}</p>
      <p>{`Chart renders: ${renders.current}`}</p>
      <ul aria-label="Chart rows">
        {rows.map((row) => (
          <li key={row.id}>{`${row.label}: ${row.value}`}</li>
        ))}
      </ul>
      <p>
        Why: an update inside a transition is allowed to wait while React keeps
        the previous UI responsive. That is right for a heavy chart behind the
        filter, but wrong for the controlled input&apos;s value: the box keeps
        the old string until the transition commits, so the user sees their
        typing arrive late. Keep the input state urgent and defer only the
        expensive result.
      </p>
    </div>
  );
}
