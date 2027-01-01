// Lesson r06, Good variant: a form with seven troubleshooting fields that
// builds one question for an AI agent or a colleague
// (docs/architecture/lessons-m8-spec.md section r06). Each step is one field;
// the built question contains the filled steps in the method's order, so a
// helper does not have to ask them back. The copy button uses the same
// clipboard fallback as the "Want to know more?" prompt. Typed TypeScript:
// typed props and state, no `any`.
import { useRef, useState } from '@lab/react';

type StepKey =
  | 'expected'
  | 'reproduce'
  | 'component'
  | 'owner'
  | 'values'
  | 'order'
  | 'tried';

type Step = {
  key: StepKey;
  label: string;
  hint: string;
};

const STEPS: Step[] = [
  {
    key: 'expected',
    label: 'Expected vs actual',
    hint: 'What should happen, and what happens instead.',
  },
  {
    key: 'reproduce',
    label: 'Steps to reproduce',
    hint: 'The exact clicks and typing that show the problem, in order.',
  },
  {
    key: 'component',
    label: 'Component',
    hint: 'Which component shows the wrong thing.',
  },
  {
    key: 'owner',
    label: 'Owner',
    hint: 'Where the wrong value comes from: the component that owns it.',
  },
  {
    key: 'values',
    label: 'Values',
    hint: 'The props, state and hook values at the owner, before and after the action.',
  },
  {
    key: 'order',
    label: 'Order of events',
    hint: 'What ran in which order: renders, effects, cleanups and responses.',
  },
  {
    key: 'tried',
    label: 'What you tried',
    hint: 'The one change you tested, and what happened when you tried it.',
  },
];

type Fields = Record<StepKey, string>;

const EMPTY: Fields = {
  expected: '',
  reproduce: '',
  component: '',
  owner: '',
  values: '',
  order: '',
  tried: '',
};

// One question in step order. An empty step is left out, so the question stays
// short instead of carrying labels with nothing under them.
function buildQuestion(fields: Fields): string {
  const lines = ['I need help with a React bug. Here is what I checked, in order:'];
  for (const step of STEPS) {
    const value = fields[step.key].trim();
    if (value) {
      lines.push(`${step.label}: ${value}`);
    }
  }
  lines.push('What is the most likely cause, and what should I check next?');
  return lines.join('\n');
}

export function QuestionBuilder() {
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [question, setQuestion] = useState('');
  const [fallback, setFallback] = useState(false);
  const questionRef = useRef<HTMLTextAreaElement>(null);

  function setField(key: StepKey, value: string) {
    setFields((current) => ({ ...current, [key]: value }));
  }

  async function copyQuestion() {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard is not available');
      }
      await navigator.clipboard.writeText(question);
      setFallback(false);
    } catch {
      questionRef.current?.select();
      setFallback(true);
    }
  }

  return (
    <div>
      <h2>Build a question a helper can answer</h2>
      <p>
        Answer the seven fields below. The built question puts them in the
        order a helper reads them, so it can be sent to an AI agent or to a colleague
        without the helper having to ask the same things back.
      </p>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          setQuestion(buildQuestion(fields));
        }}
      >
        {STEPS.map((step) => (
          <label key={step.key}>
            <span>{step.label}</span>
            <textarea
              aria-label={step.label}
              rows={2}
              value={fields[step.key]}
              onChange={(event) => setField(step.key, event.currentTarget.value)}
            />
            <span>{step.hint}</span>
          </label>
        ))}
        <button type="submit">Build question</button>
      </form>

      <section aria-label="Built question">
        <h3>Your question</h3>
        {question ? (
          <textarea
            ref={questionRef}
            aria-label="Built question"
            readOnly
            rows={8}
            value={question}
          />
        ) : (
          <p>Fill a step, then build the question to see it here.</p>
        )}
        <button type="button" disabled={question === ''} onClick={() => void copyQuestion()}>
          Copy question
        </button>
        {fallback && (
          <p className="copy-fallback" role="status">
            Press Ctrl+C
          </p>
        )}
      </section>
    </div>
  );
}
