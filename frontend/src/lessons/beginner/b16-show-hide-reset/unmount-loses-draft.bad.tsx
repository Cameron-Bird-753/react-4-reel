// Lesson b16, Bad variant: the draft is rendered with `{showDraft && <Draft />}`,
// so hiding it removes the component from the page. React unmounts it and
// discards its state, and showing it again mounts a new form with an empty
// note (docs/architecture/lessons-m7-spec.md section b16; docs/architecture/
// lesson-spec.md sections 5 and 11). Typed TypeScript: typed props, no `any`.
import { useState } from '@lab/react';

function DraftNote() {
  const [draft, setDraft] = useState('');

  return (
    <div>
      <h4>Note for Customer A</h4>
      <label>
        Draft note
        <input
          value={draft}
          onChange={(event) => setDraft(event.currentTarget.value)}
        />
      </label>
      <p>{draft === '' ? 'The draft is empty.' : `Draft: ${draft}`}</p>
    </div>
  );
}

export function UnmountLosesDraft() {
  const [showDraft, setShowDraft] = useState(true);

  return (
    <div>
      <h3>Draft removed from the page</h3>
      <button type="button" onClick={() => setShowDraft((shown) => !shown)}>
        {showDraft ? 'Hide draft' : 'Show draft'}
      </button>
      {showDraft && <DraftNote />}
      <p>
        `showDraft &amp;&amp; ...` renders nothing when the draft is hidden, so
        React unmounts the form and throws the text away.
      </p>
    </div>
  );
}
