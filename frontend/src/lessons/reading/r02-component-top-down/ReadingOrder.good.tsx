// Lesson r02, Good variant: read a 60-line CartPanel top to bottom
// (docs/architecture/lessons-m8-spec.md section r02). The fixture is split into
// the six parts a reader meets in order, each with its own colour, a word label
// and the question to ask at that part. Clicking a label marks the part the
// reader is in; the code stays visible so the order can be followed. The code is
// fixture text, never imported as code. Typed TypeScript: no `any`, no assertion.
import { useState } from '@lab/react';
import { CART_PANEL_PARTS } from './fixtures';

export function ReadingOrder() {
  const [activeId, setActiveId] = useState(CART_PANEL_PARTS[0].id);

  return (
    <div>
      <h2>Read the CartPanel top to bottom</h2>
      <p>
        Read the six parts in the order they appear: props, state, derived values, effects,
        handlers, JSX. At each part, ask the question beside its label.
      </p>

      <section aria-label="Reading parts">
        <ol>
          {CART_PANEL_PARTS.map((part) => (
            <li key={part.id}>
              <section
                aria-label={`${part.label} part`}
                style={{
                  borderLeft: `6px solid ${part.colour}`,
                  marginBottom: '1.25rem',
                  paddingLeft: '0.75rem',
                  backgroundColor: part.id === activeId ? '#f4f7fa' : undefined,
                }}
              >
                <h3>
                  <button
                    type="button"
                    aria-pressed={part.id === activeId}
                    onClick={() => setActiveId(part.id)}
                    style={{ background: 'none', border: 'none', padding: 0, font: 'inherit' }}
                  >
                    {part.label}
                  </button>
                </h3>
                <p>
                  <strong>Question to ask:</strong> {part.question}
                </p>
                {part.id === activeId && <p>Reading this part now.</p>}
                <pre>
                  <code>{part.code}</code>
                </pre>
              </section>
            </li>
          ))}
        </ol>
      </section>

      <p>
        The parts are one file: reading top to bottom is what turns a long component into
        six small questions.
      </p>
    </div>
  );
}
