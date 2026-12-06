// The three a07 variants in one place (docs/architecture/lesson-spec.md
// section 2 and docs/architecture/lessons-m16-spec.md section a07): the Good
// settings form that uses a form action, useActionState, useFormStatus and
// useOptimistic; the Bad hand-made optimistic update that never rolls back;
// and the Bad form without a pending state that sends two requests for two
// clicks. The highlights mark the lines the lesson text asks the learner to
// compare.
import type { Variant } from '../../../engine/types';
import goodSource from './SettingsForm.good.tsx?raw';
import noRollbackSource from './optimistic-no-rollback.bad.tsx?raw';
import doubleSubmitSource from './double-submit.bad.tsx?raw';
import { SettingsForm } from './SettingsForm.good';
import { OptimisticNoRollback } from './optimistic-no-rollback.bad';
import { DoubleSubmit } from './double-submit.bad';

export const goodSettingsVariant: Variant = {
  id: 'good',
  label: 'a form action that rolls back',
  kind: 'good',
  summary:
    'Submit a new widget name: it appears at once while the save is pending, the submit button disables itself, and a rejected save puts the previous name back and shows the server error.',
  Demo: SettingsForm,
  source: goodSource,
  highlights: [
    {
      lines: [36, 41],
      note: 'useFormStatus lives inside the form; pending disables the button and labels the wait',
    },
    {
      lines: [47, 51],
      note: 'useActionState supplies the form action, and useOptimistic holds the name shown while it runs',
    },
    {
      lines: [57, 74],
      note: 'the action receives FormData, shows the new name with setOptimisticName, and returns the previous name when the server rejects it',
    },
    {
      lines: [98, 108],
      note: 'the form action prop: React calls the action with the FormData instead of reloading the page',
    },
  ],
};

export const noRollbackVariant: Variant = {
  id: 'optimistic-no-rollback',
  label: 'a name that never rolls back',
  kind: 'bad',
  summary:
    'The name changes before the server answers, but the catch block never restores the saved name, so a rejected save leaves the wrong name on screen.',
  Demo: OptimisticNoRollback,
  source: noRollbackSource,
  highlights: [
    {
      lines: [31, 33],
      note: 'the hand-made optimistic update: state changes before the server has answered',
    },
    {
      lines: [44, 47],
      note: 'the bug: the catch block records the failure but never puts the last saved name back',
    },
  ],
};

export const doubleSubmitVariant: Variant = {
  id: 'double-submit',
  label: 'two saves from one click',
  kind: 'bad',
  summary:
    'The button never disables while a save is pending, so two fast clicks start two requests and the counter on screen shows both.',
  Demo: DoubleSubmit,
  source: doubleSubmitSource,
  highlights: [
    {
      lines: [22, 30],
      note: 'the handler starts a request on every submit; nothing tracks that one is already running',
    },
    {
      lines: [62, 62],
      note: 'the submit button is always enabled: there is no pending state to disable it',
    },
    {
      lines: [65, 65],
      note: 'the request counter shows how many saves the clicks started',
    },
  ],
};

export const a07Variants: Variant[] = [
  goodSettingsVariant,
  noRollbackVariant,
  doubleSubmitVariant,
];
