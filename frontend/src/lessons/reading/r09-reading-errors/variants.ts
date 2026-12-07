// The two r09 variants in one place (docs/architecture/lesson-spec.md section 2
// and docs/architecture/lessons-m11-spec.md section r09): a reader that splits
// five errors into message, where, component stack, first frame and next step,
// and a reader that starts at the bottom of the stack or only at the last line.
import type { Variant } from '../../../engine/types';
import goodSource from './ErrorReader.good.tsx?raw';
import badSource from './reading-the-wrong-line.bad.tsx?raw';
import { ErrorReader } from './ErrorReader.good';
import { ReadingTheWrongLine } from './reading-the-wrong-line.bad';

export const goodErrorReaderVariant: Variant = {
  id: 'good',
  label: 'error reader',
  kind: 'good',
  summary:
    'Five errors of the kinds a React project produces: a render error with a component stack, a TypeScript compile error, a browser TypeError, a network error and a minified production error. Pick one and the viewer splits it into the message, where it happened, the component stack, your first frame and the next step.',
  Demo: ErrorReader,
  source: goodSource,
  highlights: [
    {
      lines: [31, 35],
      note: 'the selected fixture: state only, so the viewer always shows one error at a time',
    },
    {
      lines: [47, 63],
      note: 'one button per error fixture; the error text itself is fixture data in fixtures.ts',
    },
    {
      lines: [65, 70],
      note: 'the raw error exactly as the Console, the compiler or the Network tab prints it',
    },
    {
      lines: [72, 93],
      note: 'the five parts: message, where, component stack, your first frame and next step',
    },
  ],
};

export const readingTheWrongLineVariant: Variant = {
  id: 'bad-wrong-line',
  label: 'wrong line',
  kind: 'bad',
  summary:
    'The same errors read from the bottom up, or only from the last line. Each reading lands in react-dom or in a minified bundle - library internals that cannot be fixed in this project - and the right first frame is shown beside it.',
  Demo: ReadingTheWrongLine,
  source: badSource,
  highlights: [
    {
      lines: [31, 39],
      note: 'the wrong-reader setup: start at the last line, or take only the last line',
    },
    {
      lines: [41, 48],
      note: 'why the bottom of a stack is a dead end: library internals, not the reader’s file',
    },
    {
      lines: [49, 62],
      note: 'one wrong reading per error, each with the dead end and the right frame beside it',
    },
  ],
};

export const r09Variants: Variant[] = [
  goodErrorReaderVariant,
  readingTheWrongLineVariant,
];
