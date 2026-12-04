// Lesson b01, Good variant: one small file, read top to bottom. The import
// brings in one hook, the helper parses a fixed JSON string, and the component
// returns the button and the greeting (docs/architecture/lesson-spec.md
// sections 1 and 5). Demo files of b01-b07 stay plain JavaScript inside a
// .tsx file: no type annotations, interfaces, generics or `as` (owner
// decision: TypeScript starts at b08).
import { useState } from '@lab/react';

const SAVED_PROFILE = '{"name":"Team Lead","role":"facilitator"}';

function greetingFromSavedProfile() {
  const data = JSON.parse(SAVED_PROFILE);

  return `Hello, ${data.name}! Welcome to the lesson.`;
}

export function Greeting() {
  const [greeting, setGreeting] = useState('No saved name yet. Click the button.');

  function loadSavedName() {
    setGreeting(greetingFromSavedProfile());
  }

  return (
    <div>
      <p>{greeting}</p>
      <button type="button" onClick={loadSavedName}>
        Load saved name
      </button>
    </div>
  );
}
