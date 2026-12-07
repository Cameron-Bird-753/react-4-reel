import type { Lesson } from './types';

// One readable problem per broken lesson rule; an empty list means valid.
// See docs/architecture/engine-spec.md section 2.
export function validateLesson(lesson: Lesson): string[] {
  const problems: string[] = [];
  const where = `lesson "${lesson.id}"`;

  if (!lesson.variants.some((variant) => variant.kind === 'good')) {
    problems.push(`${where} has no good variant`);
  }
  if (!lesson.variants.some((variant) => variant.kind === 'bad')) {
    problems.push(`${where} has no bad variant`);
  }

  const seenIds = new Set<string>();
  for (const variant of lesson.variants) {
    if (seenIds.has(variant.id)) {
      problems.push(`${where} has duplicate variant id "${variant.id}"`);
    }
    seenIds.add(variant.id);
    if (typeof variant.summary !== 'string' || variant.summary.trim() === '') {
      problems.push(`${where} variant "${variant.id}" has an empty summary`);
    }
    if (variant.prediction) {
      const { answer, choices } = variant.prediction;
      const answerIsIndex =
        Number.isInteger(answer) && answer >= 0 && answer < choices.length;
      if (!answerIsIndex) {
        problems.push(
          `${where} variant "${variant.id}" prediction answer ${answer} is not a valid choice index`,
        );
      }
    }
  }

  if (lesson.spotIt.length === 0) {
    problems.push(`${where} has an empty spotIt list`);
  }
  if (lesson.review.length === 0) {
    problems.push(`${where} has an empty review list`);
  }
  if (lesson.learnMore.trim() === '') {
    problems.push(`${where} has an empty learnMore prompt`);
  }

  lesson.review.forEach((review, index) => {
    const answerIsIndex =
      Number.isInteger(review.answer) &&
      review.answer >= 0 &&
      review.answer < review.choices.length;
    if (!answerIsIndex) {
      problems.push(
        `${where} review[${index}] answer ${review.answer} is not a valid choice index`,
      );
    }
  });

  return problems;
}
