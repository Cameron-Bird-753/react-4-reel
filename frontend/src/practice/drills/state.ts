// State drills: docs/architecture/practice-spec.md section 2. Each drill
// trains the Field Guide entry named by `entryId`.
import type { Drill } from '../types';

const drills: Drill[] = [
  {
    id: 'state-props-copied',
    entryId: 'props-copied-into-state',
    snippet: `function Profile({ name }: { name: string }) {
  const [displayName, setDisplayName] = useState(name);

  return (
    <label>
      Name
      <input
        value={displayName}
        onChange={(event) => setDisplayName(event.target.value)}
      />
    </label>
  );
}

// The parent saves a new profile and passes a new \`name\`.`,
    question: 'The parent passes a new `name` after saving. What does the input show?',
    choices: [
      'The new name, because props are always copied into state.',
      'The old name, because useState only reads its initial value on the first render.',
      'An empty input.',
      'It throws, because a prop cannot initialize state.',
    ],
    answer: 1,
    why: 'useState(name) ignores later prop updates: the stored snapshot stays at the value from the first render. Reset it deliberately with a key, or lift the value so there is one source of truth.',
  },
  {
    id: 'state-two-places',
    entryId: 'two-places-different-values',
    snippet: `function Cart() {
  const [items, setItems] = useState<string[]>([]);
  const [count, setCount] = useState(0);

  function add(item: string) {
    setItems([...items, item]);
    setCount(count + 1);
  }

  function removeFirst() {
    setItems(items.slice(1));
  }

  return <p>{items.length} items, badge {count}</p>;
}`,
    question: 'After adding two items and removing the first, what is wrong?',
    choices: [
      'The list has one item, but the badge still says 2, because removeFirst never updates the second copy of the count.',
      'The component crashes on removeFirst.',
      'Nothing is wrong; both values stay in step.',
      'The list updates twice and the badge stays at 0.',
    ],
    answer: 0,
    why: 'The same fact is stored twice; only add updates both, so any path that changes items leaves count behind. Derive the badge from items.length instead of keeping a second state value.',
  },
];

export default drills;
