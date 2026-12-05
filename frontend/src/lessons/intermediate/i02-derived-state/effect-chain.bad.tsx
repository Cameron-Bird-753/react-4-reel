// Lesson i02, Bad variant 2: three effects each write the next value in a
// chain. One click sets count, then an effect sets doubled, then an effect sets
// plusOne, then an effect sets label, so the click costs four renders
// (docs/architecture/lessons-m13-spec.md section i02).
import { useEffect, useState } from '@lab/react';

export function EffectChain() {
  const [count, setCount] = useState(0);
  // bad: three more state values, each calculated from the value before it.
  const [doubled, setDoubled] = useState(0);
  const [plusOne, setPlusOne] = useState(1);
  const [label, setLabel] = useState('chain of 1');

  // bad: each effect writes a value that the next effect depends on.
  useEffect(() => {
    setDoubled(count * 2);
  }, [count]);

  useEffect(() => {
    setPlusOne(doubled + 1);
  }, [doubled]);

  useEffect(() => {
    setLabel(`chain of ${plusOne}`);
  }, [plusOne]);

  return (
    <div>
      <h3>Effect chain</h3>
      <p>Count: {count}</p>
      <p>Doubled (effect 1): {doubled}</p>
      <p>Plus one (effect 2): {plusOne}</p>
      <p>Label (effect 3): {label}</p>
      <button type="button" onClick={() => setCount((current) => current + 1)}>
        Add one
      </button>
      <p>
        One click sets count; three effects then set doubled, plusOne and label in
        turn, so the Timeline shows four renders for a single click.
      </p>
    </div>
  );
}
