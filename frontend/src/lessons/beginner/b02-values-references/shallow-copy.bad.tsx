// Lesson b02, Bad variant: `{ ...original }` is a shallow copy. The new outer
// object has its own title, but its tags array is still the original array, so
// adding a tag to the copy adds it to the original too
// (docs/architecture/lesson-spec.md section 5). The objects are built in the
// click handler and only the text result goes into state.
import { useState } from '@lab/react';

const START_COPY = 'Click "Copy and rename" to copy the card.';

export function TeamCard() {
  const [copyResult, setCopyResult] = useState(START_COPY);

  function copyAndRename() {
    const original = { title: 'Dawn Watch', tags: ['ford', 'river'] };
    // Shallow copy: the outer object is new, the tags array is shared.
    const copy = { ...original };

    copy.title = 'Dawn Watch (copy)';
    copy.tags.push('night');

    setCopyResult(
      [
        `original: ${JSON.stringify(original)}`,
        `copy: ${JSON.stringify(copy)}`,
        `original.tags === copy.tags: ${original.tags === copy.tags}`,
      ].join('\n'),
    );
  }

  return (
    <div>
      <h3>Team card</h3>
      <button type="button" onClick={copyAndRename}>
        Copy and rename
      </button>
      <pre>{copyResult}</pre>
    </div>
  );
}
