// Lesson r05, Bad variant: a plausible generated SearchPanel
// (docs/architecture/lessons-m8-spec.md section r05). The names and comments
// read like a finished component, but five bugs hide under them: an effect with
// no cleanup, unhandled old or failed answers, index keys, a div button and an as cast on API data. "Run review"
// runs the checklist and shows the five findings, each linked to its Field
// Guide entry. The SearchPanel is fixture text in fixtures.ts, never imported
// as code. Typed TypeScript: typed props and state, no `any`.
import { useState } from '@lab/react';
import {
  BAD_FINDINGS,
  categoryLabel,
  fieldGuideHref,
  REVIEW_CHECKLIST,
  WRONG_SEARCH_PANEL,
} from './fixtures';

export function PlausibleButWrong() {
  const [reviewed, setReviewed] = useState(false);

  return (
    <div>
      <h2>Review a plausible SearchPanel</h2>
      <p>
        This generated SearchPanel has good names and helpful comments. Run the checklist
        before reading the comments: a reviewer who trusts the shape of the code finds
        nothing, and a reviewer who checks each category finds five problems.
      </p>

      <section aria-label="Generated code">
        <h3>Generated code</h3>
        <pre>
          <code>{WRONG_SEARCH_PANEL}</code>
        </pre>
      </section>

      <section aria-label="Review checklist">
        <h3>Review checklist</h3>
        <ul>
          {REVIEW_CHECKLIST.map((item) => {
            const finding = BAD_FINDINGS.find(
              (candidate) => candidate.category === item.category,
            );
            return (
              <li key={item.id}>
                <h4>{categoryLabel(item.category)}</h4>
                <p>{item.question}</p>
                <p>
                  {!reviewed
                    ? 'Not reviewed yet.'
                    : finding
                      ? 'Finding: this category has a problem.'
                      : 'Pass: no problem in this category.'}
                </p>
              </li>
            );
          })}
        </ul>
        <button type="button" onClick={() => setReviewed(true)}>
          Run review
        </button>
      </section>

      {reviewed && (
        <section aria-label="Findings">
          <h3>Findings</h3>
          <p>
            The five findings below are the bugs the clean SearchPanel avoids. Each one
            links the Field Guide entry that explains how to confirm and fix it.
          </p>
          <ol>
            {BAD_FINDINGS.map((finding) => (
              <li key={finding.id}>
                <h4>{finding.title}</h4>
                <p>{finding.detail}</p>
                <p>
                  Field Guide:{' '}
                  <a href={fieldGuideHref(finding.entryId)}>{finding.entryTitle}</a>
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
