// Demo fixtures for the State & leaks panel tests (engine-spec section 9): a
// hook value longer than the 80-character preview, and a pair of instances one
// of which can be unmounted so the panel can list mounted instances first.
import { useState } from '@lab/react';
import { Counter } from './counter';

export function LongValueDemo() {
  const [text] = useState('The quick brown fox jumps over the lazy dog. '.repeat(4).trim());

  return <p>{`Value length: ${text.length}`}</p>;
}

export function TogglePair() {
  const [showSecond, setShowSecond] = useState(true);

  return (
    <div>
      <Counter />
      <button type="button" onClick={() => setShowSecond((value) => !value)}>
        Toggle second
      </button>
      {showSecond && <Counter />}
    </div>
  );
}
