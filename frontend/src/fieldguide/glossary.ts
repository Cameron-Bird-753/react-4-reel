// Glossary: docs/architecture/engine-spec.md section 11 and
// docs/architecture/lesson-spec.md section 10. Entries are written by the
// content tasks; the format is `{ term, plain, technical }` keyed by term id:
//
//   'stale-closure': {
//     term: 'Stale closure',
//     plain: 'A function that still remembers an old value.',
//     technical: 'A closure captured in an earlier render; it reads that render’s snapshot.',
//   }
//
// A test renders every lesson's Technical section and every concept card's
// Technical section and fails when a <Term id> has no entry here.

export type GlossaryEntry = {
  // Display name, usually the term as it is written in prose.
  term: string;
  // One plain sentence, shown by <Term> on focus and hover.
  plain: string;
  // One technical sentence for the glossary page.
  technical: string;
};

export const GLOSSARY: Record<string, GlossaryEntry> = {};

export function glossaryEntry(id: string): GlossaryEntry | undefined {
  return GLOSSARY[id];
}

export type GlossaryRow = { id: string; entry: GlossaryEntry };

// Sorted by display term (the glossary page order).
export function glossaryEntries(glossary: Record<string, GlossaryEntry> = GLOSSARY): GlossaryRow[] {
  return Object.entries(glossary)
    .map(([id, entry]) => ({ id, entry }))
    .sort((a, b) => a.entry.term.localeCompare(b.entry.term));
}
