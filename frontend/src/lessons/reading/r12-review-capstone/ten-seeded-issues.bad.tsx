// Lesson r12, Bad variant: the same Shop + Chat code base with ten seeded
// issues (docs/architecture/lessons-m11-spec.md section r12). The code base is
// fixture text in fixtures.ts, never imported as code. The viewer marks the
// line for each issue the learner reveals, and every revealed issue links the
// Field Guide entry that explains how to confirm and fix it. Typed TypeScript:
// typed state and props, no `any`, no assertion.
import { useState } from '@lab/react';
import { ENTRY_CATEGORIES } from '../../../fieldguide/entries';
import { REVIEW_FINDINGS, SEEDED_FILES } from './fixtures';
import { FileList, FileViewer } from './review-parts';

function fileAt(path: string) {
  return SEEDED_FILES.find((file) => file.path === path) ?? SEEDED_FILES[0];
}

export function TenSeededIssues() {
  const [openedPath, setOpenedPath] = useState(SEEDED_FILES[0].path);
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  const openedFile = fileAt(openedPath);
  const revealed = REVIEW_FINDINGS.filter((finding) => revealedIds.includes(finding.id));
  const remaining = REVIEW_FINDINGS.filter((finding) => !revealedIds.includes(finding.id));
  const markedSnippets = revealed
    .filter((finding) => finding.file === openedPath)
    .map((finding) => finding.snippet);

  function revealNext() {
    const next = remaining[0];
    if (!next) {
      return;
    }
    setRevealedIds((current) => [...current, next.id]);
    setOpenedPath(next.file);
  }

  function revealAll() {
    setRevealedIds(REVIEW_FINDINGS.map((finding) => finding.id));
    setOpenedPath(REVIEW_FINDINGS[0].file);
  }

  return (
    <div>
      <h2>Ten seeded issues in one code base</h2>
      <p>
        This is the same Shop + Chat code base before the review, with ten issues
        planted across the files. Read the files first and write what you would send;
        then reveal the issues one at a time and compare. Each revealed issue marks
        its line in the viewer and links the Field Guide entry for that symptom.
      </p>

      <FileList files={SEEDED_FILES} openedPath={openedPath} onOpen={setOpenedPath} />
      <FileViewer file={openedFile} markedSnippets={markedSnippets} />

      <section aria-label="Reveal the issues">
        <h3>Reveal the seeded issues</h3>
        <p>{`Revealed ${revealed.length} of ${REVIEW_FINDINGS.length} issues.`}</p>
        <button type="button" onClick={revealNext} disabled={remaining.length === 0}>
          {remaining.length === 0 ? 'All ten issues are revealed' : 'Reveal the next issue'}
        </button>{' '}
        <button type="button" onClick={revealAll} disabled={remaining.length === 0}>
          Reveal all ten issues
        </button>
      </section>

      {revealed.length > 0 && (
        <section aria-label="Seeded issues">
          <h3>What the review found</h3>
          <ol>
            {revealed.map((finding) => (
              <li key={finding.id}>
                <h4>{finding.title}</h4>
                <p>
                  <code>{finding.file}</code> ({ENTRY_CATEGORIES[finding.category]})
                </p>
                <p>{finding.symptom}</p>
                <p>{finding.cause}</p>
                <button type="button" onClick={() => setOpenedPath(finding.file)}>
                  Open {finding.file}
                </button>
                <p>
                  <a href={`#/field-guide/${finding.entryId}`}>
                    Field Guide entry: {finding.title}
                  </a>
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
