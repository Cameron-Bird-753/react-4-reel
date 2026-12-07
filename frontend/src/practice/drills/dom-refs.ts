// DOM and refs drills: docs/architecture/practice-spec.md section 2. Each drill
// trains the Field Guide entry named by `entryId`.
import type { Drill } from '../types';

const drills: Drill[] = [
  {
    id: 'dom-ref-current-null',
    entryId: 'ref-current-is-null',
    snippet: `function Search() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(inputRef.current?.value ?? '');

  return (
    <input
      ref={inputRef}
      value={text}
      onChange={(event) => setText(event.target.value)}
    />
  );
}`,
    question: 'Why is `text` empty on the first render?',
    choices: [
      'A ref may only be read inside an event handler.',
      'The input has no name attribute.',
      'The ref is still null during the first render; refs are attached after React creates the DOM.',
      'useState may not be initialized from a ref.',
    ],
    answer: 2,
    why: 'During the first render the element does not exist yet, so inputRef.current is null. Read a ref in an effect or an event handler, not while rendering; for an initial value, pass it in explicitly.',
  },
  {
    id: 'dom-manual-change',
    entryId: 'dom-change-undone',
    snippet: `function Counter() {
  const spanRef = useRef<HTMLSpanElement>(null);
  const [count, setCount] = useState(0);

  function bump() {
    setCount(count + 1);
    if (spanRef.current) {
      spanRef.current.textContent = String(count + 1);
    }
  }

  return (
    <>
      <span ref={spanRef}>{count}</span>
      <button onClick={bump}>+1</button>
    </>
  );
}`,
    question: 'Why is writing `textContent` by hand a problem?',
    choices: [
      'textContent is read-only on a span.',
      'A ref cannot point at a span.',
      'React owns the text of that node, so the next render can overwrite the manual change and the DOM can disagree with state.',
      'setCount must be called after the DOM change.',
    ],
    answer: 2,
    why: 'Use the ref for measuring or focusing, not for writing content React renders. Change state and let React update the DOM, otherwise the two sources drift apart.',
  },
];

export default drills;
