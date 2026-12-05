// Lesson i04, Bad variant 2: the dialog opens and closes, but nothing puts
// focus back on the button that opened it. When the dialog - and the Close
// button inside it - leaves the DOM, focus falls back to <body>, so the next
// Tab starts again at the top of the page
// (docs/architecture/lessons-m13-spec.md section i04).
import { useState } from '@lab/react';

export function NoFocusReturn() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <h3>Edit product (no focus return)</h3>
      <button type="button" onClick={() => setOpen(true)}>
        Edit product
      </button>
      {open && (
        <div role="dialog" aria-modal="true" aria-labelledby="i04-no-return-title">
          <h4 id="i04-no-return-title">Edit product</h4>
          <label>
            Product name
            <input defaultValue="Garden trowel" />
          </label>
          <button type="button" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
      )}
      <p>
        Close the dialog and press Tab: focus restarts at the top of the page instead
        of the button that opened the dialog.
      </p>
    </div>
  );
}
