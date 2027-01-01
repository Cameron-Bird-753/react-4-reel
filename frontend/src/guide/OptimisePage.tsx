// "Should I optimise this?": five questions, one at a time, that end in one
// piece of advice (docs/architecture/visuals-spec.md section 3). The whole
// guide is below as a plain list too.
import { useEffect, useRef, useState } from 'react';
import '../visuals/visuals.css';

type Answer = { label: string; to: string };
type Question = { ask: string; help: string; answers: Answer[] };
type Advice = { title: string; text: string; lesson?: { id: string; name: string } };

export const QUESTIONS: Record<string, Question> = {
  slow: {
    ask: 'Is it slow for a person who uses it?',
    help: 'Use the page as they do: typing, opening, scrolling. Many renders alone are not a problem.',
    answers: [
      { label: 'Yes, I can feel it', to: 'measured' },
      { label: 'No, I only see many renders', to: 'stop' },
    ],
  },
  measured: {
    ask: 'Do you know which component takes the time?',
    help: 'Record the slow action in the React DevTools Profiler and look for the longest bar.',
    answers: [
      { label: 'Yes, I have a recording', to: 'place' },
      { label: 'No', to: 'measure' },
      { label: 'Yes, and it is not React', to: 'elsewhere' },
    ],
  },
  place: {
    ask: 'Does the slow component use the state that changes?',
    help: 'For example: a chart renders on each key, but it does not show the text.',
    answers: [
      { label: 'No, and the state can move to where it is used', to: 'move' },
      { label: 'No, but the state is shared and must stay up there', to: 'equal' },
      { label: 'It reads a context that changes', to: 'context' },
      { label: 'Yes, it needs it', to: 'kind' },
    ],
  },
  equal: {
    ask: 'Are all props of the slow component equal from one render to the next?',
    help: 'Simple values can be equal. Objects, arrays and functions made in the parent are new each time.',
    answers: [
      { label: 'Yes', to: 'memo' },
      { label: 'No, it gets a function or an object', to: 'stable' },
    ],
  },
  kind: {
    ask: 'What is the slow work?',
    help: 'Look at what the longest bar does while it renders.',
    answers: [
      { label: 'A calculation, and its inputs often stay the same', to: 'usememo' },
      { label: 'A very long list', to: 'list' },
      { label: 'It has to run on each change', to: 'transition' },
    ],
  },
};

export const ADVICE: Record<string, Advice> = {
  stop: {
    title: 'Stop here, do not optimise',
    text: 'Rendering is normal and mostly cheap. Code without memo is easier to read and has fewer ways to go wrong.',
    lesson: { id: 'o01', name: 'Measure first' },
  },
  measure: {
    title: 'Measure first',
    text: 'Without a recording you would guess, and guesses are often wrong. One recording of one slow action is enough to begin.',
    lesson: { id: 'o01', name: 'Measure first' },
  },
  elsewhere: {
    title: 'Fix that cause, not the renders',
    text: 'A slow request, a large picture or heavy layout does not get faster with memo. Look at the Network and Performance panels of the browser.',
    lesson: { id: 'r11', name: 'Performance reading' },
  },
  move: {
    title: 'Move the state down',
    text: 'Put the state and its input into a small component. Hand slow parts in as children from above. You need no memo.',
    lesson: { id: 'o05', name: 'Fix the structure first' },
  },
  context: {
    title: 'Split the context or keep its value stable',
    text: 'Everybody who reads a context renders when its value changes, memo or not. Split it by what changes together.',
    lesson: { id: 'i07', name: 'Context and renders' },
  },
  memo: {
    title: 'Wrap the slow component in memo',
    text: 'Its props are equal, so React can skip it. Measure again afterwards.',
    lesson: { id: 'a02', name: 'memo, useMemo and useCallback' },
  },
  stable: {
    title: 'memo, together with stable props',
    text: 'Use memo on the child and useCallback or useMemo for the function or object. Both halves are needed. Passing simple values is even better.',
    lesson: { id: 'o02', name: 'useCallback that does nothing' },
  },
  usememo: {
    title: 'Keep the result with useMemo',
    text: 'List simple values as dependencies and check that it really hits. The calculation must not do anything else.',
    lesson: { id: 'o04', name: 'useMemo that never hits' },
  },
  list: {
    title: 'Render fewer rows',
    text: 'Use pages, a better filter or windowing. memo helps later renders, but never the first one.',
    lesson: { id: 'o06', name: 'Long lists' },
  },
  transition: {
    title: 'Let the slow part come later',
    text: 'The work has to be done, but the input need not wait for it. Use startTransition for the slow update, or useDeferredValue together with memo on the slow part (or useMemo on the slow calculation). React can pause between components, not inside one slow component.',
    lesson: { id: 'a05', name: 'Transitions' },
  },
};

export function OptimisePage() {
  // The chosen way, as question ids; the last entry is a question or advice.
  const [path, setPath] = useState<string[]>(['slow']);
  const current = path[path.length - 1];
  const question = QUESTIONS[current];
  const advice = ADVICE[current];

  // The pressed button is gone after each choice, so the focus moves to the new
  // heading; that also makes a screen reader read it. Not on the first show.
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef(path);
  useEffect(() => {
    if (shown.current !== path) {
      shown.current = path;
      heading.current?.focus();
    }
  }, [path]);

  return (
    <section className="optimise-guide">
      <h1>Should I optimise this?</h1>
      <p>Answer a few questions. Most of the time the answer is no, and that is good news.</p>

      <div className="scene-player">
        {question && (
          <>
            <p className="scene-count">Question {path.length}</p>
            <h2 ref={heading} tabIndex={-1}>
              {question.ask}
            </h2>
            <p>{question.help}</p>
            <div className="scene-controls">
              {question.answers.map((answer) => (
                <button key={answer.to} type="button" onClick={() => setPath([...path, answer.to])}>
                  {answer.label}
                </button>
              ))}
            </div>
          </>
        )}
        {advice && (
          <>
            <p className="scene-count">Advice</p>
            <h2 ref={heading} tabIndex={-1}>
              {advice.title}
            </h2>
            <p>{advice.text}</p>
            {advice.lesson && (
              <p>
                Lesson:{' '}
                <a href={`#/lesson/${advice.lesson.id}`}>
                  {advice.lesson.id}: {advice.lesson.name}
                </a>
              </p>
            )}
          </>
        )}
      </div>
      {path.length > 1 && (
        <p className="scene-controls">
          <button type="button" onClick={() => setPath(path.slice(0, -1))}>
            Back
          </button>
          <button type="button" onClick={() => setPath(['slow'])}>
            Start again
          </button>
        </p>
      )}

      <details className="lesson-scene">
        <summary>All questions and answers as a list</summary>
        <dl>
          {Object.entries(QUESTIONS).map(([id, item]) => (
            <div key={id}>
              <dt>
                <strong>{item.ask}</strong>
              </dt>
              {item.answers.map((answer) => (
                <dd key={answer.to}>
                  {answer.label}: {QUESTIONS[answer.to]?.ask ?? ADVICE[answer.to].title}
                </dd>
              ))}
            </div>
          ))}
        </dl>
      </details>
      <p>
        See also the <a href="#/track/optimisation">Optimisation lessons</a> and the{' '}
        <a href="#/visuals">animations</a>.
      </p>
    </section>
  );
}
