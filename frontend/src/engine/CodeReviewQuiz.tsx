// Code review quiz: docs/architecture/engine-spec.md section 10. Each question
// shows its snippet (no highlights), radio choices and a Check button. The
// result is text plus the lesson's `why`; the number answered correctly is
// saved with `recordReview`, so the track page can show progress.

import { useId, useState } from 'react';
import { recordReview } from '../app/progress';
import type { CodeReview } from './types';
import { CodeViewer } from './CodeViewer';
import './engine.css';

export type CodeReviewQuizProps = {
  lessonId: string;
  review: CodeReview[];
};

type Answer = { selected: number | null; checked: boolean };

export function CodeReviewQuiz({ lessonId, review }: CodeReviewQuizProps) {
  const baseId = useId();
  const [answers, setAnswers] = useState<Answer[]>(() =>
    review.map(() => ({ selected: null, checked: false })),
  );

  function choose(questionIndex: number, choiceIndex: number) {
    setAnswers((current) =>
      current.map((answer, index) =>
        index === questionIndex ? { ...answer, selected: choiceIndex } : answer,
      ),
    );
  }

  function check(questionIndex: number) {
    const next = answers.map((answer, index) =>
      index === questionIndex ? { ...answer, checked: true } : answer,
    );
    setAnswers(next);
    const correctCount = next.filter(
      (answer, index) => answer.checked && answer.selected === review[index].answer,
    ).length;
    recordReview(lessonId, correctCount);
  }

  return (
    <div className="code-review">
      {review.map((question, questionIndex) => {
        const answer = answers[questionIndex];
        const groupName = `${baseId}-question-${questionIndex}`;
        const isCorrect = answer.selected === question.answer;

        return (
          <fieldset
            key={questionIndex}
            className="review-question"
            aria-labelledby={`${groupName}-question`}
          >
            <legend id={`${groupName}-question`}>{question.question}</legend>
            <CodeViewer code={question.snippet} label={`Snippet for question ${questionIndex + 1}`} />

            <div className="review-choices">
              {question.choices.map((choice, choiceIndex) => (
                <label key={choiceIndex} className="review-choice">
                  <input
                    type="radio"
                    name={groupName}
                    value={choiceIndex}
                    checked={answer.selected === choiceIndex}
                    disabled={answer.checked}
                    onChange={() => choose(questionIndex, choiceIndex)}
                  />
                  {choice}
                </label>
              ))}
            </div>

            <button
              type="button"
              onClick={() => check(questionIndex)}
              disabled={answer.selected === null || answer.checked}
            >
              Check
            </button>

            {answer.checked && (
              <p className={isCorrect ? 'review-result correct' : 'review-result incorrect'} role="status">
                {isCorrect ? 'Correct' : 'Incorrect'}. {question.why}
              </p>
            )}
          </fieldset>
        );
      })}
    </div>
  );
}
