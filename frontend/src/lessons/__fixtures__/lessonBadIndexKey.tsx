// Demo fixture for the lesson page tests: a second bad variant (index keys),
// so the fixture lesson has one good and two bad variants.
import { useState } from '@lab/react';

const ITEMS = ['Alpha', 'Beta'];

export function LessonBadIndexKeyDemo() {
  const [items] = useState(ITEMS);

  return (
    <ul>
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}
