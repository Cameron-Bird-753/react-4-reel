// Lesson b11, Good variant: the panel is a React result driven by one `open`
// state. The state chooses the panel's className and the button's label, so the
// two can never disagree. The ref does the one imperative job state cannot
// calculate: moving focus into the input when the panel opens
// (docs/architecture/lessons-m6-spec.md section b11; docs/architecture/
// lesson-spec.md sections 2 and 5). Typed TypeScript: typed props, no `any`.
import { useEffect, useRef, useState } from '@lab/react';

export function Panel() {
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // The ref is used for focus only, after the commit that opened the panel.
  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  return (
    <div>
      <style>{`
        .b11-panel { display: none; border-left: 4px solid #3a7; padding-left: 0.75rem; }
        .b11-panel.open { display: block; }
      `}</style>
      <h3>State drives the panel</h3>
      <p>{`Panel: ${open ? 'open' : 'closed'}`}</p>
      <button type="button" onClick={() => setOpen((value) => !value)}>
        {open ? 'Close panel' : 'Open panel'}
      </button>
      <div className={open ? 'b11-panel open' : 'b11-panel'}>
        <label>
          Name on the badge
          <input ref={inputRef} />
        </label>
      </div>
    </div>
  );
}
