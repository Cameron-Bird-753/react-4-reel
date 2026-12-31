// Lesson a05, Bad variant "transition for the input": the input's own state is
// updated inside a transition (docs/architecture/lessons-m15-spec.md section
// a05; docs/architecture/lesson-spec.md sections 2 and 5). The keystroke count
// is urgent, but the text in the box waits for the transition, so React puts
// the old text back and letters typed in the meantime are lost. A transition is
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
        Press two or three keys almost at once in the filter. The count moves
        at once, but the text in the box waits for the transition. Until then
        React puts the old text back, so a key pressed in that gap overwrites
        what you typed before and the box shows less text than the count says.
        The slower the chart, the easier this is to see.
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
      <p>{`Component renders: ${renders.current}`}</p>
      <ul aria-label="Chart rows">
        {rows.map((row) => (
          <li key={row.id}>{`${row.label}: ${row.value}`}</li>
        ))}
      </ul>
      <p>
        Why: an update inside a transition is allowed to wait while React keeps
        the previous UI responsive. That is right for a heavy chart behind the
        filter, but wrong for the controlled input&apos;s value: the box keeps
        the old string until the transition commits, so fast typing loses
        letters. Keep the input state urgent and defer only the
        expensive result.
      </p>
    </div>
  );
}
