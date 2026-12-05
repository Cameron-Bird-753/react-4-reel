// Lesson r05, Good variant: a review checklist built from the Field Guide
// categories, applied to a clean generated SearchPanel
// (docs/architecture/lessons-m8-spec.md section r05). Every row passes with a
// one-line reason, so the reader sees what a review answers when the component
// is sound. The SearchPanel is fixture text in fixtures.ts, never imported as
// code. Typed TypeScript: typed props, no `any`, no assertion.
import {
  categoryLabel,
  CLEAN_SEARCH_PANEL,
  REVIEW_CHECKLIST,
} from './fixtures';

export function ReviewChecklist() {
  return (
    <div>
      <h2>Review the generated SearchPanel</h2>
      <p>
        A generated SearchPanel can look finished and still be wrong. Read it once, then
        walk the checklist built from the Field Guide categories; each row gives the
        question to ask and the reason this clean component passes it.
      </p>

      <section aria-label="Generated code">
        <h3>Generated code</h3>
        <pre>
          <code>{CLEAN_SEARCH_PANEL}</code>
        </pre>
      </section>

      <section aria-label="Review checklist">
        <h3>Review checklist</h3>
        <ul>
          {REVIEW_CHECKLIST.map((item) => (
            <li key={item.id}>
              <h4>{categoryLabel(item.category)}</h4>
              <p>{item.question}</p>
              <p>
                <strong>Pass: </strong>
                {item.goodReason}
              </p>
            </li>
          ))}
        </ul>
        <p>
          All {REVIEW_CHECKLIST.length} checks pass. The checklist does not make the
          component correct by itself; it makes each claim visible, so a reader can check
          the reason instead of trusting the names and comments.
        </p>
      </section>
    </div>
  );
}
