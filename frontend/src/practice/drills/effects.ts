// Effects drills: docs/architecture/practice-spec.md section 2. Each drill
// trains the Field Guide entry named by `entryId`.
import type { Drill } from '../types';

const drills: Drill[] = [
  {
    id: 'effects-clock-faster',
    entryId: 'clock-runs-faster',
    snippet: `function Clock() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setSeconds((value) => value + 1), 1000);
  });

  return <p>{seconds} s</p>;
}`,
    question: 'The clock runs faster every time the component renders. Why?',
    choices: [
      'setInterval cannot be used inside useEffect.',
      'setSeconds is asynchronous, so the effect runs twice.',
      'The effect has no dependency array, so every render adds another interval and none is cleared.',
      'React StrictMode is off.',
    ],
    answer: 2,
    why: 'Without a dependency array the effect runs after every render; each run starts a new interval and the old ones keep ticking. Return a cleanup that calls clearInterval, and pass an empty dependency array for a single interval.',
  },
  {
    id: 'effects-calculation',
    entryId: 'effect-for-a-calculation',
    snippet: `function Invoice({ price, taxRate }: { price: number; taxRate: number }) {
  const [total, setTotal] = useState(0);

  useEffect(() => {
    setTotal(price * (1 + taxRate));
  }, [price, taxRate]);

  return <p>Total: {total}</p>;
}`,
    question: 'Why is keeping `total` in state and an effect a poor fit here?',
    choices: [
      'Effects may not call a state setter.',
      'It costs an extra render, shows a stale total first, and the value could be computed during render instead.',
      'The effect must also depend on `total`.',
      'price and taxRate should both be state.',
    ],
    answer: 1,
    why: 'total is derived from props, so it can be computed in the component body; the effect version renders once with the old value, commits again, and adds a dependency to keep in sync. Use an effect only for syncing with something outside React.',
  },
];

export default drills;
