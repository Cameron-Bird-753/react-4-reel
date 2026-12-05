// Lesson i08, Bad variant 1: a useState call sits inside `if (showDraft)`.
// While the draft box is shown the component calls three hooks; hiding it
// calls two, so React finds fewer hooks than during the previous render and
// throws. An on-screen table shows how the slots shifted before React throws,
// and the demo's error boundary shows the message
// (docs/architecture/lessons-m14-spec.md section i08).
import { Component, useState } from '@lab/react';
import type { ReactNode } from 'react';

type BoundaryProps = { children?: ReactNode };
type BoundaryState = { message: string };

// type needed by the strict checker: an error boundary is a class with props and state
class Boundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { message: '' };

  static getDerivedStateFromError(error: unknown): BoundaryState {
    return { message: error instanceof Error ? error.message : String(error) };
  }

  render() {
    if (this.state.message !== '') {
      return (
        <div role="alert">
          <h4>Error boundary</h4>
          <p>{this.state.message}</p>
          <p>React stopped this component; the rest of the demo keeps working.</p>
        </div>
      );
    }

    return this.props.children;
  }
}

const ROOM_MESSAGES = ['The north wall is quiet.', 'Keep watching.'];

type ConditionalHooksProps = {
  showDraft: boolean;
};

function ConditionalHooks({ showDraft }: ConditionalHooksProps) {
  const [messages] = useState<string[]>(ROOM_MESSAGES); // slot 1
  let draftState: [string, (value: string) => void] | null = null;
  if (showDraft) {
    // bad: this hook only runs while the draft box is shown, so the hook list
    // below it shifts when the box is hidden.
    draftState = useState(''); // slot 2 only while the draft box is shown
  }
  const [scroll, setScroll] = useState(0); // slot 2 when the draft is hidden, slot 3 when it is shown

  const draft = draftState === null ? '' : draftState[0];
  const setDraft = draftState === null ? null : draftState[1];

  return (
    <div>
      <p>
        Hooks called this render:{' '}
        {showDraft ? 'messages, draft, scroll' : 'messages, scroll'}
      </p>
      <ul>
        {messages.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ul>
      {setDraft !== null ? (
        <label>
          Conditional draft
          <input
            value={draft}
            onChange={(event) => setDraft(event.currentTarget.value)}
          />
        </label>
      ) : (
        <p>Draft box hidden: the useState for the draft no longer runs.</p>
      )}
      <p>Scroll position: {scroll}</p>
      <button type="button" onClick={() => setScroll(scroll + 1)}>
        Scroll down
      </button>
    </div>
  );
}

type HookRow = { slot: number; before: string; after: string };

// The hook list before the toggle (messages, draft, scroll) and after it
// (messages, scroll): slot 2 changes owner and the third slot disappears.
const HOOK_ROWS: HookRow[] = [
  { slot: 1, before: 'messages', after: 'messages' },
  { slot: 2, before: 'draft', after: 'scroll' },
  { slot: 3, before: 'scroll', after: 'nothing' },
];

export function HookInCondition() {
  const [showDraft, setShowDraft] = useState(true);
  const [rows, setRows] = useState<HookRow[]>([]);

  function toggle() {
    setRows(HOOK_ROWS);
    setShowDraft(false);
  }

  return (
    <div>
      <h3>One toggle, two hook lists</h3>
      <p>
        While the draft box is shown the component calls three hooks. Hiding it
        calls two: every slot after the draft moves up, and React cannot match
        the state to the right hook.
      </p>
      {rows.length === 0 && (
        <button type="button" onClick={toggle}>
          Hide draft box
        </button>
      )}
      {rows.length > 0 && (
        <>
          <table aria-label="Hook slots">
            <caption>Hook slots before and after the toggle</caption>
            <thead>
              <tr>
                <th scope="col">Slot</th>
                <th scope="col">Was</th>
                <th scope="col">Now</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.slot}>
                  <td>slot {row.slot}</td>
                  <td>was &lsquo;{row.before}&rsquo;</td>
                  <td>now &lsquo;{row.after}&rsquo;</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Before React throws it compares the lists: slot 2 was &apos;draft&apos;,
            now &apos;scroll&apos;.
          </p>
        </>
      )}
      <Boundary>
        <ConditionalHooks showDraft={showDraft} />
      </Boundary>
    </div>
  );
}
