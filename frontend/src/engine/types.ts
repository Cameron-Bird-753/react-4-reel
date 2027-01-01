// Lesson model: docs/architecture/lesson-spec.md section 2, with the changes
// in docs/architecture/engine-spec.md section 2.
import type { ComponentType } from 'react';

// Display names for the five tracks, in the order the home page lists them.
export const TRACKS = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
  optimisation: 'Optimisation',
  reading: 'Reading & Reviewing',
} as const;
export type TrackId = keyof typeof TRACKS;

// Display names for the four labs, in the order the track page groups by them.
// `none` is for lessons whose demo does not belong to a growing lab app.
export const LABS = {
  clock: 'Clock & Counter',
  shop: 'Shop',
  chat: 'Team Chat',
  dashboard: 'Ops Dashboard',
  none: 'No lab',
} as const;
export type LabId = keyof typeof LABS;

// `'strict'` stays a valid value so lesson files do not change; since order
// r4r-1103 the StrictMode button is shown in every demo and the mode is
// remembered in `app/uiPrefs.ts`, so listing this control changes nothing.
export type Control = 'mount' | 'strict' | 'slowNetwork' | 'step';

// A "What happens next?" question asked before the demo runs (practice-spec
// section 3). `answer` is the index of the right choice in `choices`.
export type Prediction = {
  question: string;
  choices: string[];
  answer: number;
  explain: string;
};

export type Variant = {
  id: string;
  label: string;
  kind: 'good' | 'bad';
  // One or two plain sentences: what the learner sees in the demo and why it
  // happens; shown above the code (lesson-spec section 2).
  summary: string;
  Demo: ComponentType;
  // Source via `?raw`; `@lab/react` is shown as `react` by the code viewer.
  source: string;
  highlights?: { lines: [number, number]; note: string }[];
  // Optional prediction, shown before the demo on the lesson page only
  // (practice-spec section 3); validated by `validateLesson`.
  prediction?: Prediction;
  // The variant's point (a double render, a double effect run, a double send)
  // only shows with StrictMode on. `VariantView` then shows the usability-spec
  // section 3 callout and a button that turns StrictMode on.
  needsStrictMode?: true;
};

export type CodeReview = {
  snippet: string;
  question: string;
  choices: string[];
  answer: number;
  why: string;
};

// The seven troubleshooting steps of docs/architecture/curriculum.md, in
// order, each optional so a lesson fills in only the steps that matter.
export type TroubleshootingNotes = {
  describe?: string;
  locate?: string;
  owner?: string;
  inspect?: string;
  order?: string;
  hypothesis?: string;
  prevent?: string;
};

export type Lesson = {
  id: string; // e.g. 'b14'
  track: TrackId;
  lab: LabId;
  title: string;
  plainGoal: string;
  // At least one good and at least one bad variant (checked by validateLesson).
  variants: Variant[];
  controls?: Control[];
  Plain: ComponentType;
  Technical: ComponentType;
  // Per bad variant: what the learner sees, and why.
  whatBreaks: ComponentType;
  spotIt: { tool: string; steps: string[] }[];
  versions: {
    same: string;
    changed?: { r18: string; r19: string; note: string };
    newIn19?: boolean;
    // One react.dev page per claim (engine-spec section 2).
    source: string | string[];
  };
  review: CodeReview[]; // >= 1
  learnMore: string; // LLM prompt, lesson-spec section 6
  concepts: string[]; // concept card ids, lesson-spec section 10
  pitfalls: string[]; // field-guide entry ids, lesson-spec section 11
  troubleshooting?: TroubleshootingNotes;
};
