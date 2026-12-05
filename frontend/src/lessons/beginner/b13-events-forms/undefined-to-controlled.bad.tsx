// Lesson b13, Bad variant: `useState()` starts `undefined`, so the first render
// has no value and React treats the input as uncontrolled. The button then
// makes it a string, and React warns that the input changed from uncontrolled
// to controlled (docs/architecture/lessons-m7-spec.md section b13;
// docs/architecture/lesson-spec.md sections 5 and 11). Typed TypeScript: typed
// props, no `any`.
import { useState } from '@lab/react';

export function UndefinedToControlled() {
  const [name, setName] = useState<string | undefined>(undefined);

  return (
    <div>
      <h3>Undefined becomes a string</h3>
      <label>
        Name
        <input value={name} onChange={(event) => setName(event.currentTarget.value)} />
      </label>
      <button type="button" onClick={() => setName('Scout')}>
        Fill the name
      </button>
      <p>{`Name: ${name ?? '(not set)'}`}</p>
      <p>The first render has no value; filling it in switches the input to controlled.</p>
    </div>
  );
}
