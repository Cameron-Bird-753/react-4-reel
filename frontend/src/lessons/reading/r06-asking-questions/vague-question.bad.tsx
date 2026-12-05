// Lesson r06, Bad variant: the question "It doesn't work, fix it"
// (docs/architecture/lessons-m8-spec.md section r06). The demo shows the vague
// answer such a question tends to get, as fixed text with no model call, beside
// the questions a helper has to ask back before they can start. The text is
// data, not a request.
import { useState } from '@lab/react';

const VAGUE_QUESTION = 'It doesn\u2019t work, fix it.';

const VAGUE_ANSWER =
  'Try refreshing the page. If that does not help, clear the cache and rebuild. ' +
  'Without more detail, this is the best I can suggest.';

const QUESTIONS_BACK = [
  'What did you expect to happen, and what happens instead?',
  'What are the exact steps that show the problem?',
  'Which component shows the wrong thing?',
  'Where does the wrong value come from: which component owns it?',
  'What are the props, state and hook values at the owner?',
  'What ran in which order: effects, cleanups, responses and renders?',
  'What have you already tried, and what changed?',
];

export function VagueQuestion() {
  const [sent, setSent] = useState(false);

  return (
    <div>
      <h2>A vague question gets a vague answer</h2>
      <p>
        &quot;It doesn&apos;t work&quot; gives a helper nothing to check: no expected
        result, no steps, no component, no values. The answer below is what such a
        question tends to get, because nothing in it narrows the cause down.
      </p>

      <section aria-label="The vague question">
        <h3>The question</h3>
        <p>{VAGUE_QUESTION}</p>
        <button type="button" onClick={() => setSent(true)}>
          Send the vague question
        </button>
      </section>

      {sent && (
        <section aria-label="The vague answer">
          <h3>The answer it gets</h3>
          <p>{VAGUE_ANSWER}</p>
        </section>
      )}

      <section aria-label="Questions back">
        <h3>Questions a helper has to ask back</h3>
        <p>
          Nothing in the question answers any of these, so the helper has to ask all
          seven before they can start:
        </p>
        <ol>
          {QUESTIONS_BACK.map((question) => (
            <li key={question}>{question}</li>
          ))}
        </ol>
      </section>
    </div>
  );
}
