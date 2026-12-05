// Lesson r02, Bad variant: a tangled CartPanel that hides three mistakes
// (docs/architecture/lessons-m8-spec.md section r02). The fixture stores a
// derived total in state and syncs it with an effect, mutates the items prop in
// a handler, and hides an `&&` whose left side is a number. The reader's
// checklist marks the three findings only after "Show findings" is clicked.
// Typed TypeScript: no `any`, no assertion.
import { useState } from '@lab/react';
import { CART_PANEL_PARTS, TANGLED_FINDINGS, TANGLED_SOURCE } from './fixtures';

export function TangledComponent() {
  const [showFindings, setShowFindings] = useState(false);

  return (
    <div>
      <h2>Read the tangled CartPanel</h2>
      <p>
        This component works well enough to look fine. Read it top to bottom with the six
        questions, then show the findings the checklist marks.
      </p>

      <pre>
        <code>{TANGLED_SOURCE}</code>
      </pre>

      <h3>Reader&apos;s checklist</h3>
      <ol>
        {CART_PANEL_PARTS.map((part) => (
          <li key={part.id}>
            <strong>{part.label}:</strong> {part.question}
          </li>
        ))}
      </ol>

      <button type="button" onClick={() => setShowFindings(true)}>
        Show findings
      </button>

      {showFindings && (
        <section aria-label="Findings">
          <h3>Findings</h3>
          <ol>
            {TANGLED_FINDINGS.map((finding) => (
              <li key={finding.id}>
                <h4>{finding.title}</h4>
                <p>
                  <strong>Catching question:</strong> {finding.question}
                </p>
                <p>{finding.detail}</p>
                <p>
                  <strong>Fix:</strong> {finding.fix}
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
