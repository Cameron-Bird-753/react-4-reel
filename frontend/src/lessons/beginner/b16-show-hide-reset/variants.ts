// The four b16 variants in one place: the lesson page and the
// `subtree-resets-focus-lost` and `reset-or-persist-wrong` Field Guide entries
// reuse these Good and Bad components (docs/architecture/lesson-spec.md
// section 2; lessons-m7-spec.md section b16).
import type { Variant } from '../../../engine/types';
import goodSource from './CustomerNote.good.tsx?raw';
import componentInsideSource from './component-inside-component.bad.tsx?raw';
import unmountLosesSource from './unmount-loses-draft.bad.tsx?raw';
import noResetSource from './no-reset-on-switch.bad.tsx?raw';
import { CustomerNote as GoodCustomerNote } from './CustomerNote.good';
import { ComponentInsideComponent } from './component-inside-component.bad';
import { UnmountLosesDraft } from './unmount-loses-draft.bad';
import { NoResetOnSwitch } from './no-reset-on-switch.bad';

export const goodCustomerNoteVariant: Variant = {
  id: 'good',
  label: 'hide without unmounting',
  kind: 'good',
  summary:
    'The draft is hidden with the hidden attribute, so the form and its text stay on the page. "Switch customer" gives the form a new key, so the old draft is thrown away on purpose and the next customer starts with an empty note.',
  Demo: GoodCustomerNote,
  source: goodSource,
  highlights: [
    {
      lines: [27, 28],
      note: 'NoteForm is a module-level component that owns the draft: the same type on every render, so React keeps its state',
    },
    {
      lines: [46, 47],
      note: 'one piece of state for the current customer and one for whether the draft is visible',
    },
    {
      lines: [60, 63],
      note: '"Hide draft" only flips a flag; "Switch customer" moves to the next customer in the list',
    },
    {
      lines: [66, 67],
      note: 'hidden={!showDraft} hides the same mounted form, and key={customer.id} is the reset that is wanted',
    },
  ],
};

export const componentInsideComponentVariant: Variant = {
  id: 'bad-component-inside-component',
  label: 'component inside component',
  kind: 'bad',
  summary:
    'The NoteInput component is declared inside the parent, so every keystroke creates a new component type. React unmounts the old input and mounts an empty one: the text disappears and the field loses focus after one character.',
  Demo: ComponentInsideComponent,
  source: componentInsideSource,
  highlights: [
    {
      lines: [27, 27],
      note: 'the bug: NoteInput is defined inside ComponentInsideComponent, so it is a new component type on every render',
    },
    {
      lines: [35, 38],
      note: 'each keystroke updates the parent state, which re-renders the parent and re-creates NoteInput',
    },
    {
      lines: [55, 56],
      note: 'the new NoteInput mounts with empty state; the parent keeps the saved text that proves the keystroke happened',
    },
  ],
};

export const unmountLosesDraftVariant: Variant = {
  id: 'bad-unmount-loses-draft',
  label: 'unmount loses the draft',
  kind: 'bad',
  summary:
    'The draft is rendered with {showDraft && <DraftNote />}, so hiding it removes it from the page. React unmounts the form and discards its state; showing it again mounts a new form with an empty note.',
  Demo: UnmountLosesDraft,
  source: unmountLosesSource,
  highlights: [
    {
      lines: [27, 27],
      note: 'the show flag the button toggles',
    },
    {
      lines: [35, 35],
      note: 'the bug: && renders nothing when the draft is hidden, so React unmounts DraftNote and throws its state away',
    },
  ],
};

export const noResetOnSwitchVariant: Variant = {
  id: 'bad-no-reset-on-switch',
  label: 'no reset on switch',
  kind: 'bad',
  summary:
    'The form sits at the same position, is the same component type and has no key, so React keeps it when the customer changes. The new customer sees the previous customer\u2019s draft.',
  Demo: NoResetOnSwitch,
  source: noResetSource,
  highlights: [
    {
      lines: [24, 24],
      note: 'NoteForm owns the draft, and React can keep this instance across a customer change',
    },
    {
      lines: [43, 44],
      note: 'the customer changes, but the form below stays at the same position in the tree',
    },
    {
      lines: [56, 56],
      note: 'the bug: no key, so React has no reason to throw the form away when the customer changes',
    },
  ],
};

export const b16Variants: Variant[] = [
  goodCustomerNoteVariant,
  componentInsideComponentVariant,
  unmountLosesDraftVariant,
  noResetOnSwitchVariant,
];
