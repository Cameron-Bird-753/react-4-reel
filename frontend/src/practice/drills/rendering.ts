// Rendering drills: docs/architecture/practice-spec.md section 2. Each drill
// trains the Field Guide entry named by `entryId`.
import type { Drill } from '../types';

const drills: Drill[] = [
  {
    id: 'rendering-random-value',
    entryId: 'random-values-every-render',
    snippet: `function Dice() {
  const roll = Math.floor(Math.random() * 6) + 1;
  const [count, setCount] = useState(0);

  return (
    <>
      <p>Roll: {roll}</p>
      <button onClick={() => setCount(count + 1)}>Again</button>
    </>
  );
}`,
    question: 'What is wrong with this component?',
    choices: [
      'Math.random may not be called inside a component body.',
      'useState must be the first statement in the component.',
      'The random roll is recalculated on every render, so the number changes whenever the count changes.',
      'The button needs an explicit type attribute.',
    ],
    answer: 2,
    why: 'The component body runs on every render, so `roll` is a new random value each time and the number jumps whenever any state changes. Compute a random value once, in an event handler or a state initializer, instead of during render.',
  },
  {
    id: 'rendering-one-step-behind',
    entryId: 'value-one-step-behind',
    snippet: `function Counter() {
  const [count, setCount] = useState(0);

  function addThree() {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
  }

  return <button onClick={addThree}>+3 ({count})</button>;
}`,
    question: 'After one click, what does the button show?',
    choices: ['3', '1', '0, then 3 after another click', 'It throws an error.'],
    answer: 1,
    why: 'Each setCount(count + 1) reads the count of the current render, which is still 0, so all three calls queue the same value and the last one wins. Pass an updater (setCount((value) => value + 1)) to apply each step to the previous result.',
  },
];

export default drills;
