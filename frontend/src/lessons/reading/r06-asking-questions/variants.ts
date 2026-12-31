// The two r06 variants in one place (docs/architecture/lesson-spec.md section 2
// and docs/architecture/lessons-m8-spec.md section r06): a form that builds one
// question from the seven troubleshooting steps, and the vague question that
// makes a helper ask all seven back.
import type { Variant } from '../../../engine/types';
import goodSource from './QuestionBuilder.good.tsx?raw';
import badSource from './vague-question.bad.tsx?raw';
import { QuestionBuilder } from './QuestionBuilder.good';
import { VagueQuestion } from './vague-question.bad';

export const goodQuestionBuilderVariant: Variant = {
  id: 'good',
  label: 'question builder',
  kind: 'good',
  summary:
    'A form with seven fields taken from the troubleshooting steps. Fill in what you saw and the demo builds one question, in the order a helper reads it, that contains the expected result, the steps to reproduce and the values you found. The copy button falls back to selecting the text when the clipboard is unavailable.',
  Demo: QuestionBuilder,
  source: goodSource,
  highlights: [
    {
      lines: [25, 61],
      note: 'seven fields from the troubleshooting steps, in the order the method uses',
    },
    {
      lines: [77, 87],
      note: 'the built question keeps the filled steps in order and leaves an empty step out',
    },
    {
      lines: [121, 140],
      note: 'the form: one named field per step, submitted through buildQuestion',
    },
    {
      lines: [142, 162],
      note: 'the built question and the copy button with the clipboard fallback',
    },
  ],
};

export const vagueQuestionVariant: Variant = {
  id: 'bad-vague-question',
  label: 'vague question',
  kind: 'bad',
  summary:
    'The question "It doesn\'t work, fix it." carries no expected result, steps, component or values, so the demo answers with a fixed, unhelpful suggestion and lists the seven questions a helper would have to ask back before they could start.',
  Demo: VagueQuestion,
  source: badSource,
  highlights: [
    {
      lines: [8, 12],
      note: 'the vague question and the fixed answer it gets: no model is called',
    },
    {
      lines: [14, 22],
      note: 'the questions a helper has to ask back, one per field of the Good form',
    },
    {
      lines: [36, 49],
      note: 'the demo shows the vague question, sends it and shows the answer',
    },
    {
      lines: [51, 62],
      note: 'the questions-back list beside the answer',
    },
  ],
};

export const r06Variants: Variant[] = [goodQuestionBuilderVariant, vagueQuestionVariant];
