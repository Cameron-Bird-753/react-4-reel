import type { ComponentType } from 'react';
import { expect, it } from 'vitest';
import type { Lesson } from './types';
import { validateLesson } from './validateLesson';

const Demo: ComponentType = () => null;

function makeLesson(overrides: Partial<Lesson> = {}): Lesson {
  return {
    id: 't01',
    track: 'beginner',
    lab: 'none',
    title: 'Test lesson',
    plainGoal: 'Learn what the fixture teaches.',
    variants: [
      {
        id: 'good',
        label: 'Good',
        kind: 'good',
        summary: 'The good fixture counts up in state.',
        Demo,
        source: 'export const good = true;',
      },
      {
        id: 'bad',
        label: 'Bad',
        kind: 'bad',
        summary: 'The bad fixture counts up too, without a cleanup.',
        Demo,
        source: 'export const good = false;',
      },
    ],
    Plain: Demo,
    Technical: Demo,
    whatBreaks: Demo,
    spotIt: [{ tool: 'Console', steps: ['Read the error'] }],
    versions: {
      same: 'The same in React 18 and 19.',
      source: ['https://react.dev/learn', 'https://react.dev/reference/react'],
    },
    review: [{ snippet: 'x', question: 'Why?', choices: ['Because', 'No reason'], answer: 0, why: 'It is.' }],
    learnMore: 'Explain this to me.',
    concepts: [],
    pitfalls: [],
    ...overrides,
  };
}

it('returns no problems for a valid lesson', () => {
  expect(validateLesson(makeLesson())).toEqual([]);
});

it('reports a lesson with no bad variant', () => {
  const lesson = makeLesson({
    variants: [{ id: 'good', label: 'Good', kind: 'good', summary: 'Good.', Demo, source: 'export const x = 1;' }],
  });

  const problems = validateLesson(lesson);

  expect(problems).toHaveLength(1);
  expect(problems[0]).toContain('t01');
  expect(problems[0]).toContain('no bad variant');
});

it('reports a lesson with no good variant', () => {
  const lesson = makeLesson({
    variants: [{ id: 'bad', label: 'Bad', kind: 'bad', summary: 'Bad.', Demo, source: 'export const x = 0;' }],
  });

  const problems = validateLesson(lesson);

  expect(problems).toHaveLength(1);
  expect(problems[0]).toContain('t01');
  expect(problems[0]).toContain('no good variant');
});

it('reports a variant with an empty summary', () => {
  const lesson = makeLesson({
    variants: [
      { id: 'good', label: 'Good', kind: 'good', summary: '   ', Demo, source: 'export const x = 1;' },
      { id: 'bad', label: 'Bad', kind: 'bad', summary: 'Bad.', Demo, source: 'export const x = 0;' },
    ],
  });

  const problems = validateLesson(lesson);

  expect(problems).toHaveLength(1);
  expect(problems[0]).toContain('t01');
  expect(problems[0]).toContain('variant "good"');
  expect(problems[0]).toContain('summary');
});

it('reports a duplicate variant id', () => {
  const lesson = makeLesson({
    variants: [
      { id: 'good', label: 'Good', kind: 'good', summary: 'Good.', Demo, source: 'export const x = 1;' },
      { id: 'bad', label: 'Bad', kind: 'bad', summary: 'Bad.', Demo, source: 'export const x = 0;' },
      { id: 'bad', label: 'Bad again', kind: 'bad', summary: 'Bad again.', Demo, source: 'export const x = -1;' },
    ],
  });

  const problems = validateLesson(lesson);

  expect(problems).toHaveLength(1);
  expect(problems[0]).toContain('t01');
  expect(problems[0]).toContain('duplicate variant id "bad"');
});

it('reports an empty spotIt list', () => {
  const problems = validateLesson(makeLesson({ spotIt: [] }));

  expect(problems).toHaveLength(1);
  expect(problems[0]).toContain('t01');
  expect(problems[0]).toContain('spotIt');
});

it('reports an empty review list', () => {
  const problems = validateLesson(makeLesson({ review: [] }));

  expect(problems).toHaveLength(1);
  expect(problems[0]).toContain('t01');
  expect(problems[0]).toContain('review');
});

it('reports an empty learnMore prompt', () => {
  const problems = validateLesson(makeLesson({ learnMore: '   ' }));

  expect(problems).toHaveLength(1);
  expect(problems[0]).toContain('t01');
  expect(problems[0]).toContain('learnMore');
});

it.each([-1, 2])('reports review answer index %i out of range', (answer) => {
  const lesson = makeLesson({
    review: [{ snippet: 'x', question: 'Why?', choices: ['A', 'B'], answer, why: 'It is.' }],
  });

  const problems = validateLesson(lesson);

  expect(problems).toHaveLength(1);
  expect(problems[0]).toContain('t01');
  expect(problems[0]).toContain('review[0]');
  expect(problems[0]).toContain(`answer ${answer}`);
});

it('accepts a variant with an in-range prediction', () => {
  const lesson = makeLesson();
  lesson.variants[0] = {
    ...lesson.variants[0],
    prediction: {
      question: 'What happens next?',
      choices: ['One render', 'Three renders'],
      answer: 0,
      explain: 'The three calls share one render.',
    },
  };

  expect(validateLesson(lesson)).toEqual([]);
});

it.each([-1, 1.5, 2])('reports prediction answer index %s out of range', (answer) => {
  const lesson = makeLesson();
  lesson.variants[0] = {
    ...lesson.variants[0],
    prediction: {
      question: 'What happens next?',
      choices: ['One render', 'Three renders'],
      answer,
      explain: 'The three calls share one render.',
    },
  };

  const problems = validateLesson(lesson);

  expect(problems).toHaveLength(1);
  expect(problems[0]).toContain('t01');
  expect(problems[0]).toContain('variant "good"');
  expect(problems[0]).toContain('prediction');
  expect(problems[0]).toContain(`answer ${answer}`);
});
