// Lesson a09, Bad variant: an "outside click" check that closes the dialog on
// any click (docs/architecture/lessons-m16-spec.md section 0 and section a09).
// The settings card listens for clicks and closes the dialog when the click
// target is not inside the card's DOM node. The dialog is portalled into a
// layer outside the card, so every click inside the dialog is "outside" by that
// check, even though React delivered the event through the card: React events
// bubble through the React tree, not the DOM tree. The demo shows the
// confusion in its log.
//
// Typed TypeScript: typed props and event handlers, no `any`.
import { useEffect, useRef, useState } from '@lab/react';
import type { KeyboardEvent, MouseEvent } from 'react';
import { createPortal } from 'react-dom';

const FOCUSABLE = 'button, input, select, textarea, [href]';
const TITLE_ID = 'a09-bad-outside-dialog-title';
const MAX_LOG_LINES = 4;

export function OutsideClickCloses() {
  const [open, setOpen] = useState(false);
  const [portalHost, setPortalHost] = useState<HTMLDivElement | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const openerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      firstFieldRef.current?.focus();
      return;
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      openerRef.current?.focus();
    }
  }, [open]);

  function addLog(line: string) {
    setLog((current) => [...current.slice(-(MAX_LOG_LINES - 1)), line]);
  }

  function close(reason: string) {
    setOpen(false);
    addLog(`Dialog closed: ${reason}.`);
  }

  // The bug: the check asks the DOM whether the click target is inside the
  // card. The dialog lives in the portal layer, so the answer is "outside"
  // for every click in the dialog, even though React just bubbled the same
  // click through the card in the React tree.
  function onCardClick(event: MouseEvent<HTMLDivElement>) {
    const card = event.currentTarget;
    const target = event.target;
    if (target instanceof Node && !card.contains(target)) {
      close(
        'the card\'s outside-click check saw a click outside its DOM node, although the click was inside the dialog',
      );
    }
  }

  function onDialogKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      close('Escape');
      return;
    }
    if (event.key !== 'Tab') {
      return;
    }
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (element) => !element.hasAttribute('disabled'),
    );
    if (focusable.length === 0) {
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    } else if (!dialog.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <div>
      <h3>Ops Dashboard: the outside-click check closes the dialog</h3>
      <p>
        The card closes the dialog whenever a click looks &quot;outside&quot; it.
        Open the dialog and click the text inside it: the dialog closes, because
        the click bubbled to the card through the React tree while the DOM says
        the dialog is somewhere else.
      </p>

      <div ref={setPortalHost} data-testid="portal-layer" />

      <div
        className="settings-card"
        data-testid="settings-card"
        onClick={onCardClick}
        style={{ border: '1px solid #888', borderRadius: '0.375rem', padding: '0.75rem' }}
      >
        <p>Widget: Ops grid</p>
        <button ref={openerRef} type="button" onClick={() => setOpen(true)}>
          Open widget settings
        </button>

        {/* The portal call sits in this card's JSX, so the dialog click bubbles
            to the card's onClick; the dialog's DOM nodes go to the portal
            layer, outside this card. */}
        {open && portalHost
          ? createPortal(
              <div
                data-testid="backdrop"
                style={{
                  position: 'fixed',
                  inset: 0,
                  display: 'grid',
                  placeItems: 'center',
                  background: 'rgba(15, 23, 42, 0.45)',
                }}
              >
                <div
                  ref={dialogRef}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby={TITLE_ID}
                  data-testid="settings-dialog"
                  onKeyDown={onDialogKeyDown}
                  style={{
                    width: 'min(24rem, 90vw)',
                    padding: '1rem',
                    borderRadius: '0.5rem',
                    background: '#fff',
                    color: '#111',
                  }}
                >
                  <h4 id={TITLE_ID}>Widget settings</h4>
                  <label>
                    Widget title
                    <input ref={firstFieldRef} defaultValue="Ops grid" />
                  </label>
                  <p>Click this sentence inside the dialog. It should not close it.</p>
                  <button type="button" onClick={() => close('Cancel')}>
                    Cancel
                  </button>
                  <button type="button" onClick={() => close('Save')}>
                    Save
                  </button>
                </div>
              </div>,
              portalHost,
            )
          : null}
      </div>

      <p>
        Wrong result: a click inside the dialog closes it. The check used the
        DOM tree; React delivered the event through the React tree.
      </p>
      <ol aria-label="Bubbling log">
        {log.map((line, index) => (
          <li key={`${index}:${line}`}>{line}</li>
        ))}
      </ol>
    </div>
  );
}
