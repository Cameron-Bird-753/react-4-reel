// Lesson i04, Good variant: an "Edit product" dialog. Opening it moves focus to
// the first field, Tab and Shift+Tab stay inside it, Escape closes it, and focus
// returns to the button that opened it. The render counter lives in a ref: it is
// a diagnostic, so changing it must not schedule a render
// (docs/architecture/lessons-m13-spec.md section i04).
import { useEffect, useRef, useState } from '@lab/react';
import type { KeyboardEvent } from 'react';

const FOCUSABLE = 'button, input';

export function EditDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('Garden trowel');
  const [price, setPrice] = useState('9');
  const [savedName, setSavedName] = useState('Garden trowel');
  const openerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  // Tracks whether the dialog was open, so the effect returns focus only after
  // a real close and never steal it on the first mount.
  const wasOpen = useRef(false);
  const renderCount = useRef(0);

  // A ref for a diagnostic value: it changes on every render, but nothing on
  // screen waits for it, so it must not cause a render of its own.
  renderCount.current += 1;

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

  function close() {
    setOpen(false);
  }

  function handleDialogKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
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
      <h3>Edit product dialog</h3>
      <p>Saved name: {savedName}</p>
      <button ref={openerRef} type="button" onClick={() => setOpen(true)}>
        Edit product
      </button>
      <p>Renders so far (kept in a ref): {renderCount.current}</p>
      {open && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="i04-dialog-title"
          onKeyDown={handleDialogKeyDown}
        >
          <h4 id="i04-dialog-title">Edit product</h4>
          <label>
            Product name
            <input
              ref={firstFieldRef}
              value={name}
              onChange={(event) => setName(event.currentTarget.value)}
            />
          </label>
          <label>
            Price
            <input
              value={price}
              inputMode="decimal"
              onChange={(event) => setPrice(event.currentTarget.value)}
            />
          </label>
          <button type="button" onClick={close}>
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              setSavedName(name);
              close();
            }}
          >
            Save
          </button>
          <p>Tab stays inside this dialog; Escape closes it.</p>
        </div>
      )}
      <p>
        The focus effect runs after the commit, when the ref points at the real input;
        reading it during render would have found null.
      </p>
    </div>
  );
}
