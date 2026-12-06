// Lesson a09, Bad variant: a dialog-shaped overlay with no dialog semantics
// (docs/architecture/lessons-m16-spec.md section 0 and section a09). The
// overlay is a plain div: no role="dialog", no aria-modal, no accessible name,
// no focus moved into it, no Tab trap, no Escape handler and no focus return.
// It looks like a dialog on screen, but a screen reader announces no dialog and
// a keyboard user starts at the page controls behind it.
//
// Typed TypeScript: typed props, no `any`.
import { useState } from '@lab/react';

const MAX_LOG_LINES = 4;

export function NoDialogSemantics() {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState<string[]>([]);

  function addLog(line: string) {
    setLog((current) => [...current.slice(-(MAX_LOG_LINES - 1)), line]);
  }

  return (
    <div>
      <h3>Ops Dashboard: an overlay without dialog semantics</h3>
      <p>
        Open the overlay. It looks like a dialog, but it is a div: the
        accessibility tree has no dialog, focus stays on this page, Tab walks
        the controls behind the overlay, and Escape does nothing.
      </p>

      <button
        type="button"
        onClick={() => {
          setOpen(true);
          addLog('The overlay opened; focus stayed on this button.');
        }}
      >
        Open widget settings
      </button>

      {open ? (
        <div
          data-testid="plain-overlay"
          style={{
            position: 'fixed',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            background: 'rgba(15, 23, 42, 0.45)',
          }}
        >
          <div
            data-testid="plain-panel"
            style={{
              width: 'min(24rem, 90vw)',
              padding: '1rem',
              borderRadius: '0.5rem',
              background: '#fff',
              color: '#111',
            }}
          >
            <p>
              <strong>Widget settings</strong>
            </p>
            <p>
              This is a div with no role, no label and no focus handling. A
              screen reader does not know a dialog opened.
            </p>
            <label>
              Widget title
              <input defaultValue="Ops grid" />
            </label>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                addLog('Close was clicked with the mouse; nothing returns focus.');
              }}
            >
              Close
            </button>
          </div>
        </div>
      ) : null}

      <ol aria-label="Semantics log">
        {log.map((line, index) => (
          <li key={`${index}:${line}`}>{line}</li>
        ))}
      </ol>
    </div>
  );
}
