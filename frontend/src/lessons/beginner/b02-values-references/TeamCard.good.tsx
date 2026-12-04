// Lesson b02, Good variant: a real copy of a team card. The objects are built
// inside the click handlers and only the text result goes into state, so the
// demo shows plain JavaScript copying without mixing in React state rules
// (docs/architecture/lesson-spec.md sections 2 and 5). Demo files of b01-b07
// stay plain JavaScript inside a .tsx file: no type annotations, interfaces,
// generics or `as` (owner decision: TypeScript starts at b08).
import { useState } from '@lab/react';

const START_COPY = 'Click "Copy and rename" to copy the card.';
const START_COMPARE = 'Click "Compare values" to run the === checks.';

export function TeamCard() {
  const [copyResult, setCopyResult] = useState(START_COPY);
  const [compareResult, setCompareResult] = useState(START_COMPARE);

  function copyAndRename() {
    const original = { title: 'Dawn Watch', tags: ['ford', 'river'] };
    // A real copy: new outer object and a new tags array.
    const copy = { ...original, tags: [...original.tags] };

    copy.title = 'Dawn Watch (copy)';
    copy.tags.push('night');

    setCopyResult(
      [
        `original: ${JSON.stringify(original)}`,
        `copy: ${JSON.stringify(copy)}`,
        `original === copy: ${original === copy}`,
        `original.tags === copy.tags: ${original.tags === copy.tags}`,
      ].join('\n'),
    );
  }

  function compareValues() {
    const first = 7;
    const second = 7;
    const left = { title: 'Dawn Watch' };
    const right = { title: 'Dawn Watch' };

    setCompareResult(
      [
        `first === second: ${first === second}`,
        `left === right: ${left === right}`,
        `left: ${JSON.stringify(left)}`,
        `right: ${JSON.stringify(right)}`,
      ].join('\n'),
    );
  }

  return (
    <div>
      <h3>Team card</h3>
      <button type="button" onClick={copyAndRename}>
        Copy and rename
      </button>
      <button type="button" onClick={compareValues}>
        Compare values
      </button>
      <pre>{copyResult}</pre>
      <pre>{compareResult}</pre>
    </div>
  );
}
