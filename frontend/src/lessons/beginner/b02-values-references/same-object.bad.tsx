// Lesson b02, Bad variant: `const copy = original` copies the reference, so
// there is one object with two names. Renaming the copy renames the original
// too (docs/architecture/lesson-spec.md section 5). The objects are built in
// the click handler and only the text result goes into state.
import { useState } from '@lab/react';

const START_COPY = 'Click "Copy and rename" to copy the card.';

export function TeamCard() {
  const [copyResult, setCopyResult] = useState(START_COPY);

  function copyAndRename() {
    const original = { title: 'Dawn Watch', tags: ['ford', 'river'] };
    // Not a copy: both names point at the same object.
    const copy = original;

    copy.title = 'Dawn Watch (copy)';
    copy.tags.push('night');

    setCopyResult(
      [
        `original: ${JSON.stringify(original)}`,
        `copy: ${JSON.stringify(copy)}`,
        `original === copy: ${original === copy}`,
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
