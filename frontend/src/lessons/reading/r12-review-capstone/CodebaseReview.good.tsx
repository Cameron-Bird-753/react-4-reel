// Lesson r12, Good variant: review the Shop + Chat code base after the review
// was applied (docs/architecture/lessons-m11-spec.md section r12). The code
// base is fixture text in fixtures.ts, never imported as code. The learner
// reads a file, writes a finding by Field Guide category, then checks the
// finding against the model review, which reveals one item at a time. Typed
// TypeScript: typed state and props, no `any`, no assertion.
import { useState } from '@lab/react';
import { ENTRY_CATEGORIES, isEntryCategory } from '../../../fieldguide/entries';
import type { EntryCategory } from '../../../fieldguide/entries';
import { REVIEWED_FILES, REVIEW_FINDINGS } from './fixtures';
import { FileList, FileViewer } from './review-parts';

type DraftFinding = {
  id: number;
  file: string;
  category: EntryCategory;
  note: string;
};

function fileAt(path: string) {
  return REVIEWED_FILES.find((file) => file.path === path) ?? REVIEWED_FILES[0];
}

export function CodebaseReview() {
  const [openedPath, setOpenedPath] = useState(REVIEWED_FILES[0].path);
  const [draftFile, setDraftFile] = useState(REVIEWED_FILES[0].path);
  const [draftCategory, setDraftCategory] = useState<EntryCategory>('state');
  const [draftNote, setDraftNote] = useState('');
  const [drafts, setDrafts] = useState<DraftFinding[]>([]);
  const [nextId, setNextId] = useState(1);

  const openedFile = fileAt(openedPath);

  function chooseCategory(value: string) {
    if (isEntryCategory(value)) {
      setDraftCategory(value);
    }
  }

  function addFinding() {
    const note = draftNote.trim();
    if (note === '') {
      return;
    }
    setDrafts((current) => [
      ...current,
      { id: nextId, file: draftFile, category: draftCategory, note },
    ]);
    setNextId((id) => id + 1);
    setDraftNote('');
  }

  return (
    <div>
      <h2>Review the Shop + Chat code base</h2>
      <p>
        Read the files in the order lesson r02 uses, ask the r05 checklist questions
        of each one, and record each finding by Field Guide category. The model
        review below lists the ten findings this review produced; open one to compare
        it with your note.
      </p>

      <FileList files={REVIEWED_FILES} openedPath={openedPath} onOpen={setOpenedPath} />
      <FileViewer file={openedFile} />

      <section aria-label="Your review">
        <h3>Write a finding</h3>
        <p>Choose the file, the Field Guide category and the note you would send.</p>
        <label>
          File for the finding
          <select value={draftFile} onChange={(event) => setDraftFile(event.currentTarget.value)}>
            {REVIEWED_FILES.map((file) => (
              <option key={file.path} value={file.path}>
                {file.path}
              </option>
            ))}
          </select>
        </label>
        <label>
          Field Guide category
          <select
            value={draftCategory}
            onChange={(event) => chooseCategory(event.currentTarget.value)}
          >
            {Object.entries(ENTRY_CATEGORIES).map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Finding
          <textarea
            value={draftNote}
            onChange={(event) => setDraftNote(event.currentTarget.value)}
            rows={3}
          />
        </label>
        <button type="button" onClick={addFinding}>
          Add finding
        </button>

        <h4>Your findings</h4>
        {drafts.length === 0 ? (
          <p>No findings yet. Add one above.</p>
        ) : (
          <ol>
            {drafts.map((draft) => (
              <li key={draft.id}>
                <code>{draft.file}</code> ({ENTRY_CATEGORIES[draft.category]}): {draft.note}
              </li>
            ))}
          </ol>
        )}
      </section>

      <section aria-label="Model review">
        <h3>Model review: ten findings</h3>
        <p>
          Each item is one review comment: what the reviewer saw, the cause, the
          smallest fix and the Field Guide entry that explains it.
        </p>
        <ol>
          {REVIEW_FINDINGS.map((finding) => (
            <li key={finding.id}>
              <details>
                <summary>{finding.title}</summary>
                <p>
                  <strong>File:</strong> <code>{finding.file}</code> (
                  {ENTRY_CATEGORIES[finding.category]})
                </p>
                <p>
                  <strong>Symptom:</strong> {finding.symptom}
                </p>
                <p>
                  <strong>Cause:</strong> {finding.cause}
                </p>
                <p>
                  <strong>Fix:</strong> {finding.fix}
                </p>
                <p>
                  <a href={`#/field-guide/${finding.entryId}`}>
                    Field Guide entry: {finding.title}
                  </a>
                </p>
              </details>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
