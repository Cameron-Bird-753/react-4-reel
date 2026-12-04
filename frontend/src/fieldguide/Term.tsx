// <Term>: docs/architecture/engine-spec.md section 11. Renders the text as a
// <dfn> with a link to the glossary page and the plain meaning, shown on hover
// and on keyboard focus. A missing entry still renders the text (the coverage
// test reports the id); `entry` is the test hook for content-free fixtures.

import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import type { GlossaryEntry } from './glossary';
import { glossaryEntry } from './glossary';
import './fieldguide.css';

export type TermProps = {
  id: string;
  children?: ReactNode;
  // Test hook: supply a glossary entry without touching the registry.
  entry?: GlossaryEntry;
};

export function Term({ id, children, entry = glossaryEntry(id) }: TermProps) {
  const [open, setOpen] = useState(false);
  const meaningId = useId();
  const text = children ?? entry?.term ?? id;

  return (
    <dfn
      className="term"
      data-term={id}
      data-term-missing={entry ? undefined : 'true'}
    >
      <a
        href="#/glossary"
        className="term-link"
        aria-describedby={open ? meaningId : undefined}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
      >
        {text}
      </a>
      {entry && open && (
        <span id={meaningId} className="term-meaning" role="note">
          {entry.plain}
        </span>
      )}
    </dfn>
  );
}
