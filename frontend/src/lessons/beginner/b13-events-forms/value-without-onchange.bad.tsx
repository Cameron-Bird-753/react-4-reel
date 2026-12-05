// Lesson b13, Bad variant: `value={name}` without an onChange handler. React
// keeps the input at the value it rendered, so the keystroke never changes
// what is on screen and React logs a warning about a value without onChange
// (docs/architecture/lessons-m7-spec.md section b13; docs/architecture/
// lesson-spec.md sections 5 and 11). Typed TypeScript: typed props, no `any`.
import { useState } from '@lab/react';

export function ValueWithoutOnChange() {
  const [name] = useState('Scout');

  return (
    <div>
      <h3>Typing does nothing</h3>
      <label>
        Name
        <input value={name} />
      </label>
      <p>{`Name in state: ${name}`}</p>
      <p>The input ignores every keystroke because no onChange handler writes the draft.</p>
    </div>
  );
}
