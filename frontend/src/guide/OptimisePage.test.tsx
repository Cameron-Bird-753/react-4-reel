// The decision guide (docs/architecture/visuals-spec.md section 3).
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it } from 'vitest';
import { lessons } from '../lessons';
import { ADVICE, OptimisePage, QUESTIONS } from './OptimisePage';

afterEach(cleanup);

it('leads from each answer to a question or advice, and reaches all of them', () => {
  const reached = new Set(['slow']);
  for (const question of Object.values(QUESTIONS)) {
    for (const answer of question.answers) {
      expect(QUESTIONS[answer.to] ?? ADVICE[answer.to], answer.to).toBeDefined();
      reached.add(answer.to);
    }
  }
  expect([...reached].sort()).toEqual([...Object.keys(QUESTIONS), ...Object.keys(ADVICE)].sort());
});

it('links only to lessons that exist', () => {
  const ids = lessons.map((lesson) => lesson.id);
  for (const advice of Object.values(ADVICE)) {
    expect(ids).toContain(advice.lesson?.id);
  }
});

it('says stop when nobody feels that it is slow, and goes back', async () => {
  const user = userEvent.setup();
  render(<OptimisePage />);
  expect(document.activeElement).toBe(document.body);

  await user.click(screen.getByRole('button', { name: 'No, I only see many renders' }));
  expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Stop here, do not optimise' }));

  await user.click(screen.getByRole('button', { name: 'Back' }));
  expect(screen.getByRole('heading', { name: 'Is it slow for a person who uses it?' })).toBeDefined();
});
