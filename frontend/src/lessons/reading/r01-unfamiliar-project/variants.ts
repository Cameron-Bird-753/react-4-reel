// The two r01 variants in one place: the lesson page shows the same Good and
// Bad tours (docs/architecture/lesson-spec.md section 2 and docs/architecture/
// lessons-m8-spec.md section r01).
import type { Variant } from '../../../engine/types';
import goodSource from './ProjectTour.good.tsx?raw';
import badSource from './guess-and-grep.bad.tsx?raw';
import { ProjectTour } from './ProjectTour.good';
import { GuessAndGrep } from './guess-and-grep.bad';

export const goodProjectTourVariant: Variant = {
  id: 'good',
  label: 'guided tour',
  kind: 'good',
  summary:
    'A file tree and a file viewer follow the project in the order its code runs, from package.json and the entry point to the routes and the screen component. Choosing "Cart badge" opens src/cart/CartContext.tsx and shows the path that found it.',
  Demo: ProjectTour,
  source: goodSource,
  highlights: [
    {
      lines: [12, 19],
      note: 'the reading order: package.json -> entry point -> App -> routes -> the screen component -> its data',
    },
    {
      lines: [44, 50],
      note: 'the target is looked up by following the tree, then the file that defines CartBadge is opened',
    },
    {
      lines: [78, 87],
      note: 'the tour records every step that led to the file, so the reader can check it',
    },
  ],
};

export const guessAndGrepVariant: Variant = {
  id: 'bad-guess-and-grep',
  label: 'guess and grep',
  kind: 'bad',
  summary:
    'The same tree, but the tour opens files in name order and stops at the first file containing "cart". That match is an unused old component, and the search also hits a test file before the file the app really renders.',
  Demo: GuessAndGrep,
  source: badSource,
  highlights: [
    {
      lines: [10, 18],
      note: 'name order plus the first text match: the file is chosen by its name and its text, not by what the app renders',
    },
    {
      lines: [41, 47],
      note: 'the search opens the first match, whatever kind of file it is',
    },
    {
      lines: [69, 89],
      note: 'the wrong file and the real matches are shown together, which is the bug',
    },
  ],
};

export const r01Variants: Variant[] = [goodProjectTourVariant, guessAndGrepVariant];
