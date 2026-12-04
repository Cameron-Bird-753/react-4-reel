import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { getProgress } from '../app/progress';
import { fixtureLesson } from '../lessons/__fixtures__/lessonFixture';
import { CodeReviewQuiz } from './CodeReviewQuiz';

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(cleanup);

function questionGroup(index: number) {
  return screen.getByRole('group', { name: fixtureLesson.review[index].question });
}

it('shows each question with its snippet and radio choices', () => {
  render(<CodeReviewQuiz lessonId={fixtureLesson.id} review={fixtureLesson.review} />);

  expect(screen.getAllByRole('group')).toHaveLength(fixtureLesson.review.length + 2); // questions + snippets
  for (const [index, question] of fixtureLesson.review.entries()) {
    const group = questionGroup(index);
    for (const choice of question.choices) {
      expect(within(group).getByRole('radio', { name: choice })).toBeDefined();
    }
    expect(within(group).getByRole('button', { name: 'Check' })).toBeDefined();
  }
});

it('shows Correct plus why and saves the right count', () => {
  render(<CodeReviewQuiz lessonId={fixtureLesson.id} review={fixtureLesson.review} />);

  const first = questionGroup(0);
  fireEvent.click(within(first).getByRole('radio', { name: fixtureLesson.review[0].choices[0] }));
  fireEvent.click(within(first).getByRole('button', { name: 'Check' }));

  const result = within(first).getByRole('status');
  expect(result.textContent).toContain('Correct');
  expect(result.textContent).toContain(fixtureLesson.review[0].why);
  expect(getProgress()[fixtureLesson.id]?.reviewCorrect).toBe(1);

  // The answer is locked after checking.
  expect(within(first).getByRole('radio', { name: fixtureLesson.review[0].choices[0] })).toHaveProperty(
    'disabled',
    true,
  );
});

it('shows Incorrect plus why for a wrong answer and saves 0', () => {
  render(<CodeReviewQuiz lessonId={fixtureLesson.id} review={fixtureLesson.review} />);

  const first = questionGroup(0);
  fireEvent.click(within(first).getByRole('radio', { name: fixtureLesson.review[0].choices[1] }));
  fireEvent.click(within(first).getByRole('button', { name: 'Check' }));

  const result = within(first).getByRole('status');
  expect(result.textContent).toContain('Incorrect');
  expect(result.textContent).toContain(fixtureLesson.review[0].why);
  expect(getProgress()[fixtureLesson.id]?.reviewCorrect).toBe(0);
});

it('counts only the questions answered correctly and saves after each check', () => {
  render(<CodeReviewQuiz lessonId={fixtureLesson.id} review={fixtureLesson.review} />);

  const first = questionGroup(0);
  fireEvent.click(within(first).getByRole('radio', { name: fixtureLesson.review[0].choices[0] }));
  fireEvent.click(within(first).getByRole('button', { name: 'Check' }));
  expect(getProgress()[fixtureLesson.id]?.reviewCorrect).toBe(1);

  const second = questionGroup(1);
  fireEvent.click(within(second).getByRole('radio', { name: fixtureLesson.review[1].choices[0] }));
  fireEvent.click(within(second).getByRole('button', { name: 'Check' }));
  expect(getProgress()[fixtureLesson.id]?.reviewCorrect).toBe(1);
});
