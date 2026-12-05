// Lesson b11, Bad variant: "Toggle panel" changes only the class on the panel,
// the jQuery way. React's `open` state never changes, so the label still says
// "Closed" while the class makes the panel visible: two sources of truth for
// the same fact (docs/architecture/lessons-m6-spec.md section b11;
// docs/architecture/lesson-spec.md sections 5 and 11). Typed TypeScript: typed
// props, no `any`.
import { useState } from '@lab/react';

export function ClassToggleDrift() {
  // The state the label reads. The click below never updates it.
  const [open] = useState(false);

  function togglePanel() {
    document.getElementById('b11-drift-panel')?.classList.toggle('open');
  }

  return (
    <div>
      <style>{`
        .b11-drift-panel { display: none; border-left: 4px solid #c60; padding-left: 0.75rem; }
        .b11-drift-panel.open { display: block; }
      `}</style>
      <h3>Class toggle drift</h3>
      <p>{`Panel: ${open ? 'Open' : 'Closed'}`}</p>
      <button type="button" onClick={togglePanel}>
        Toggle panel
      </button>
      <div id="b11-drift-panel" className="b11-drift-panel">
        Panel content
      </div>
    </div>
  );
}
