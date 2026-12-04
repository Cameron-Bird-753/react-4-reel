// Lesson b01, Bad variant: the Good file with one typo in the key it reads
// from the parsed data. JSON.parse returns `any`, so `data.nmae` passes lint
// and the type check; at runtime the key is undefined and the string method
// after it throws (docs/architecture/lesson-spec.md section 5). The greeting
// stays unchanged because the throw happens before setGreeting runs.
import { useState } from '@lab/react';

const SAVED_PROFILE = '{"name":"Team Lead","role":"facilitator"}';

function greetingFromSavedProfile() {
  const data = JSON.parse(SAVED_PROFILE);

  return `Hello, ${data.nmae.trim()}! Welcome to the lesson.`;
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
