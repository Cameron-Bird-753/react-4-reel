// Troubleshooting card: docs/architecture/engine-spec.md section 11 and
// docs/architecture/lesson-spec.md section 9. The seven steps are the ones of
// docs/architecture/curriculum.md ("Troubleshooting method"), in order. The
// "Ask an AI agent" box turns the filled-in notes into one question, following
// the "asking well" pattern of the same section.

import { useRef, useState } from 'react';
import type { TroubleshootingNotes } from '../engine/types';
import './fieldguide.css';

export type TroubleshootingStep = {
  key: keyof TroubleshootingNotes;
  name: string;
  meaning: string;
};

export const TROUBLESHOOTING_STEPS: readonly TroubleshootingStep[] = [
  {
    key: 'describe',
    name: 'Describe',
    meaning: 'Expected vs actual, and the exact steps to reproduce it.',
  },
  {
    key: 'locate',
    name: 'Locate',
    meaning: 'Which component shows the wrong thing.',
  },
  {
    key: 'owner',
    name: 'Find the owner',
    meaning: 'Which state, data value or resource owns what you see.',
  },
  {
    key: 'inspect',
    name: 'Inspect',
    meaning: 'Props, state and hook values at the owner, now and after the action.',
  },
  {
    key: 'order',
    name: 'Order of events',
    meaning: 'What ran in which order: effects, cleanups, responses, renders.',
  },
  {
    key: 'hypothesis',
    name: 'One hypothesis, smallest change',
    meaning: 'Change one thing, then reproduce it again.',
  },
  {
    key: 'prevent',
    name: 'Prevent',
    meaning: 'A test, a lint rule, StrictMode or a type that catches it next time.',
  },
];

// One question built from the notes, in step order (curriculum.md, "asking
// well"). Empty steps are left out so the question stays short.
export function buildTroubleshootingQuestion(notes: TroubleshootingNotes): string {
  const lines = ['I need help with a React bug. Here is what I have checked so far:'];
  for (const step of TROUBLESHOOTING_STEPS) {
    const note = notes[step.key];
    if (note) {
      lines.push(`${step.name}: ${note}`);
    }
  }
  lines.push('What is the most likely cause, and what should I check next?');
  return lines.join('\n');
}

function AskAiAgent({ notes }: { notes: TroubleshootingNotes }) {
  const question = buildTroubleshootingQuestion(notes);
  const questionRef = useRef<HTMLTextAreaElement>(null);
  const [fallback, setFallback] = useState(false);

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
    <div className="ask-ai">
      <h4>Ask an AI agent</h4>
      <p className="ask-ai-hint">
        Copy this question; it already contains what you have checked.
      </p>
      <textarea
        ref={questionRef}
        className="ask-ai-question"
        aria-label="Question for an AI agent"
        readOnly
        rows={8}
        value={question}
      />
      <button type="button" onClick={() => void copyQuestion()}>
        Copy question
      </button>
      {fallback && (
        <p className="copy-fallback" role="status">
          Press Ctrl+C
        </p>
      )}
    </div>
  );
}

export type TroubleshootingCardProps = {
  notes: TroubleshootingNotes;
};

export function TroubleshootingCard({ notes }: TroubleshootingCardProps) {
  return (
    <div className="troubleshooting-card">
      <h3>7-step troubleshooting card</h3>
      <p className="troubleshooting-intro">
        Walk the steps in order and write down what you find. The card is the same for every bug.
      </p>
      <ol className="troubleshooting-steps">
        {TROUBLESHOOTING_STEPS.map((step) => {
          const note = notes[step.key];
          return (
            <li key={step.key} data-step={step.key} className="troubleshooting-step">
              <h4>{step.name}</h4>
              <p className="troubleshooting-meaning">{step.meaning}</p>
              {note ? (
                <p className="troubleshooting-note">{note}</p>
              ) : (
                <p className="troubleshooting-empty">Not filled in yet.</p>
              )}
            </li>
          );
        })}
      </ol>
      <AskAiAgent notes={notes} />
    </div>
  );
}
