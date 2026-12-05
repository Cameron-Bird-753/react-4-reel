// Lesson b07, Good variant: one Counter component used twice, so each copy
// keeps its own number. Under the counters an "Element view" prints the object
// that JSX makes for <Counter label="Cups" /> (type, props, key) beside the
// createElement call it stands for (docs/architecture/lessons-m6-spec.md
// section b07; docs/architecture/lesson-spec.md sections 2 and 5). Demo files
// stay plain JavaScript inside a .tsx file: only the annotations the strict
// checker requires are present, each marked with a comment.
import { createElement, useState } from '@lab/react';

// type needed by the strict checker: the component takes a label prop
function Counter({ label }: { label: string }) {
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>
        {label}: {count}
      </p>
      <button type="button" aria-label={`Add one to ${label}`} onClick={() => setCount(count + 1)}>
        +1
      </button>
    </div>
  );
}

export function ReactCounter() {
  // The object JSX makes for <Counter label="Cups" />: createElement returns the
  // same kind of element, so the Element view can read its fields directly.
  const element = createElement(Counter, { label: 'Cups' });
  const typeName = element.type === Counter ? 'Counter' : String(element.type);

  return (
    <div>
      <h3>Two counters, one component</h3>
      <div>
        <Counter label="Cups" />
        <Counter label="Mugs" />
      </div>
      <h4>Element view</h4>
      <pre aria-label="Element view">{`JSX:           <Counter label="Cups" />
createElement: createElement(Counter, { label: 'Cups' })
type:          ${typeName} (the function itself)
props:         ${JSON.stringify(element.props)}
key:           ${String(element.key)}`}</pre>
    </div>
  );
}
