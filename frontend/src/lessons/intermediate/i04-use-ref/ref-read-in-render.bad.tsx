// Lesson i04, Bad variant 1: the value is read from inputRef.current during
// render. On the first render the ref is still null, before the commit that
// creates the input, so the read throws. The demo catches the error and shows
// it on screen instead of taking the page down
// (docs/architecture/lessons-m13-spec.md section i04).
import { useRef, useState } from '@lab/react';

export function RefReadInRender() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [name, setName] = useState('Garden trowel');

  let mirrored = '';
  let errorText = '';
  try {
    // Bad: the ref is null during the first render. The `!` silences the type
    // checker about exactly the null the learner is about to meet.
    mirrored = inputRef.current!.value;
  } catch (error) {
    errorText = error instanceof Error ? error.message : String(error);
  }

  return (
    <div>
      <h3>Read a ref during render</h3>
      <label>
        Product name
        <input
          ref={inputRef}
          value={name}
          onChange={(event) => setName(event.currentTarget.value)}
        />
      </label>
      <p>Read during render: {mirrored === '' ? '(nothing yet)' : mirrored}</p>
      {errorText === '' ? (
        <p>The read found the input this time, but the value can be a render behind.</p>
      ) : (
        <p role="alert">The render read the ref before the input existed: {errorText}</p>
      )}
      <p>
        Hooks run before the browser has the DOM, so on the first render the ref is
        still null.
      </p>
    </div>
  );
}
