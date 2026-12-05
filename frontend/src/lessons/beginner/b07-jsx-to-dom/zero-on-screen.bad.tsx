// Lesson b07, Bad variant: {cups.length && <CupList />} renders the number 0
// when the cup list is empty. The page does not crash, so the learner sees a
// stray "0" where the list should be and has to notice it
// (docs/architecture/lessons-m6-spec.md section b07;
// docs/architecture/lesson-spec.md section 5). Demo files stay plain
// JavaScript inside a .tsx file: only the annotations the strict checker
// requires are present, each marked with a comment.
import { useState } from '@lab/react';

const CUP_FIXTURE = [
  { id: 'studio-cup', name: 'Studio cup' },
  { id: 'travel-cup', name: 'Travel cup' },
];

// The same shape as a filled list, so the state needs no type annotation.
const EMPTY_CUPS = CUP_FIXTURE.slice(0, 0);

// type needed by the strict checker: the list takes the cups it shows
function CupList({ cups }: { cups: { id: string; name: string }[] }) {
  return (
    <ul aria-label="Cups">
      {cups.map((cup) => (
        <li key={cup.id}>{cup.name}</li>
      ))}
    </ul>
  );
}

export function ZeroOnScreen() {
  const [cups, setCups] = useState(EMPTY_CUPS);
  const isEmpty = cups.length === 0;

  return (
    <div>
      <h3>Your cup list</h3>
      <div>
        {cups.length && <CupList cups={cups} />}
      </div>
      <p>{isEmpty ? 'The list is empty.' : `${cups.length} cups in the list.`}</p>
      <button type="button" onClick={() => setCups(isEmpty ? CUP_FIXTURE : EMPTY_CUPS)}>
        {isEmpty ? 'Add two cups' : 'Empty the list'}
      </button>
    </div>
  );
}
