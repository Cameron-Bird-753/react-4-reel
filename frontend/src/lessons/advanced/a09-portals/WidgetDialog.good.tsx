// Lesson a09, Good variant: the widget settings dialog
// (docs/architecture/lessons-m16-spec.md section 0 and section a09;
// docs/architecture/lesson-spec.md sections 2 and 5). The dialog is rendered
// with createPortal into a node this demo owns, inside the demo canvas and not
// document.body, so the demo's own unmount removes it. The dialog has
// role="dialog", aria-modal and a labelled title, moves focus to its first
// field, keeps Tab and Shift+Tab inside, closes on Escape and returns focus to
// the button that opened it. A click inside the dialog still bubbles to the
// settings card through the React tree, although the dialog is not a DOM child
// of the card: the on-screen log shows it.
//
// Typed TypeScript: typed props and event handlers, no `any`.
import { useEffect, useRef, useState } from '@lab/react';
import type { KeyboardEvent, MouseEvent } from 'react';
import { createPortal } from 'react-dom';

const FOCUSABLE = 'button, input, select, textarea, [href]';
const TITLE_ID = 'a09-good-dialog-title';
const MAX_LOG_LINES = 4;

export function WidgetDialogDemo() {
  const [open, setOpen] = useState(false);
  const [portalHost, setPortalHost] = useState<HTMLDivElement | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const openerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  // Tracks whether the dialog was open, so the effect returns focus only after
  // a real close and never steals it on the first mount.
  const wasOpen = useRef(false);

  // Focus moves to the first field after the commit that opened the dialog,
  // and back to the opener after the commit that closed it.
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

  // The card is the React parent of the portalled dialog, so a click inside
  // the dialog bubbles here even though the dialog's DOM node is not inside
  // the card's DOM node.
  function onCardClick(event: MouseEvent<HTMLDivElement>) {
    const target = event.target;
    if (target instanceof Element && target.closest('[role="dialog"]')) {
      addLog(
        'The settings card got the click from inside the dialog: React sent it up the React tree, not the DOM tree.',
      );
    }
  }

  // The backdrop closes only when the click starts on the backdrop itself.
  // A click inside the dialog also bubbles to the backdrop, but its target is
  // a node inside the dialog, so the dialog stays open.
  function onBackdropClick(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) {
      close('a click on the backdrop');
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
    if (event.shiftKey && (active === first || active === dialog)) {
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
      <h3>Ops Dashboard: widget settings in a dialog</h3>
      <p>
        The settings dialog is portalled into a node this demo owns. Open it,
        press Tab: focus stays inside. Close it with Escape or the backdrop:
        focus returns to the button that opened it.
      </p>

      {/* The portal host: a node in the demo canvas, outside the card's DOM. */}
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

        {/* The portal call is a React child of this card, so clicks inside the
            portalled dialog bubble to the card's onClick; the dialog's DOM
            nodes go to the portal layer above, outside this card. */}
        {open && portalHost
          ? createPortal(
              <div
                className="a09-backdrop"
                data-testid="backdrop"
                onClick={onBackdropClick}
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
                  // A click on plain text focuses the dialog, not the page body.
                  tabIndex={-1}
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
                  <p>Choose how the widget behaves. This text is inside the dialog.</p>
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

      <div>
        <p>The dialog sits in the portal layer, not inside the settings card&apos;s DOM.</p>
        <ol aria-label="Bubbling log">
          {log.map((line, index) => (
            <li key={`${index}:${line}`}>{line}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}
