// Lesson b07, Bad variant: the parent calls Counter({ label: 'Cups' }) instead
// of rendering <Counter label="Cups" />. The counter's useState then belongs to
// the parent, so showing and hiding the counter changes the parent's hook count
// and React throws. An error boundary inside this demo file catches it and shows
// the message, so the page keeps running (docs/architecture/lessons-m6-spec.md
// section b07; docs/architecture/lesson-spec.md section 5). Demo files stay
// plain JavaScript inside a .tsx file: only the annotations the strict checker
// requires are present, each marked with a comment.
import { Component, createElement, useState } from '@lab/react';
import type { ReactNode } from 'react';

// type needed by the strict checker: an error boundary is a class with props and state
class Boundary extends Component<{ children?: ReactNode }, { message: string }> {
  state = { message: '' };

  static getDerivedStateFromError(error: unknown) {
    return { message: error instanceof Error ? error.message : String(error) };
  }

  render() {
    if (this.state.message !== '') {
      return (
        <div role="alert">
          <h4>Error boundary</h4>
          <p>{this.state.message}</p>
          <p>The page is still up; the Console has the component stack.</p>
        </div>
      );
    }

    return this.props.children;
  }
}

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

function ToggleAndCounter() {
  const [showCounter, setShowCounter] = useState(false);

  return (
    <div>
      <h3>Show and hide the counter</h3>
      <button type="button" onClick={() => setShowCounter(!showCounter)}>
        {showCounter ? 'Hide counter' : 'Show counter'}
      </button>
      {showCounter && Counter({ label: 'Cups' })}
    </div>
  );
}

export function ComponentCalledAsFunction() {
  // The parent is made with createElement on purpose, so the error is React's
  // own hook-count message for the bug in ToggleAndCounter.
  return (
    <div>
      <h3>A counter called like a function</h3>
      <Boundary>{createElement(ToggleAndCounter)}</Boundary>
    </div>
  );
}
