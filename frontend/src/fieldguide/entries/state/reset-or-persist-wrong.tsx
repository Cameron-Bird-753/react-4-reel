// Field Guide entry: state resets when it should persist, or persists when it
// should reset (lessons b16 and a01, docs/architecture/lesson-spec.md section
// 11 and the seed line "State reset when it should persist / persisted when it
// should reset"). The demo reuses the b16 Good customer note form and its Bad
// no-reset-on-switch form, so the learner sees the draft reset on purpose in
// one and follow the wrong customer in the other. Lesson a01 adds the
// reconciliation view: a changed element type or a shifted unkeyed position
// throws the instance and its state away.
import {
  goodCustomerNoteVariant,
  noResetOnSwitchVariant,
} from '../../../lessons/beginner/b16-show-hide-reset/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'reset-or-persist-wrong',
  symptom:
    'A draft, filter or form value is attached to the wrong thing: it survives a customer or item switch that should have reset it, or it disappears after a hide and show that should have kept it. React kept or replaced the component instance, and the state went with it.',
  plainSymptom: 'State resets when it should persist, or persists when it should reset',
  category: 'state',
  causes: [
    {
      cause:
        'The form keeps its state when the selected item changes: it is the same component type at the same position and has no key. React reuses the instance, updates the props and keeps the hook values, so the previous item\u2019s draft is shown under the new item.',
      howToConfirm: [
        {
          tool: 'React DevTools Components panel',
          steps: [
            'Select the form, note its hooks, then switch the customer or item: the same instance and the same draft appear under the new heading.',
            'Check that the form sits at the same position in the tree before and after the switch and that no key is shown on it.',
          ],
        },
        {
          tool: 'Timeline panel',
          steps: [
            'Switch the item: no "unmount Form" line appears between the two values, which means React kept the instance.',
            'Compare with the Good variant, where switching produces a render of a new instance, such as "render NoteForm (2)", and an "unmount NoteForm" line for the old one.',
          ],
        },
        {
          tool: 'the component source',
          steps: [
            'Find the element that receives the changing item: if it has no key, React has no reason to treat it as a different instance.',
          ],
        },
      ],
      fix: 'Give the form key={item.id} (the customer id, the product id) so a change of item changes the identity and React unmounts the old form and mounts a fresh one. Use a value that is stable for the item, never the array index when the list can be reordered.',
    },
    {
      cause:
        'The state is thrown away when the component is hidden by removing it from the tree (`{show && <Form />}`) or when its key changes on every render. Rendering nothing or a new key makes React unmount the component; a later show mounts a new instance with initial state, so the draft is gone.',
      howToConfirm: [
        {
          tool: 'Timeline panel',
          steps: [
            'Hide the form and look for "unmount Form"; that line is the state being discarded.',
            'Show it again and look for a render under a new instance number, such as "Form (2)": a fresh instance starts from the initial value.',
          ],
        },
        {
          tool: 'React DevTools Components panel',
          steps: [
            'Select the form, hide and show it, then select it again: it is a new instance and its hooks are empty.',
            'Check the key shown for the element: a key that changes on every render (a random value, a new object) makes every render a new instance.',
          ],
        },
        {
          tool: 'the component source',
          steps: [
            'Find how the form is hidden: `{show && <Form />}` removes it from the tree, while hidden={!show} only changes CSS.',
            'Check the key expression: an item id is stable, Math.random() or a freshly created object is not.',
          ],
        },
      ],
      fix: 'To keep the state, keep the component mounted and hide it with the hidden attribute or CSS instead of rendering nothing. To reset it on purpose, use a key that identifies the item (key={item.id}) and change that key when the item changes; never use a key that changes on every render.',
    },
  ],
  demo: { good: goodCustomerNoteVariant, bad: noResetOnSwitchVariant },
  concepts: ['identity'],
  lessons: ['b16', 'a01'],
  scene: 'hide-or-remove',
  learnMore: `I am learning React (beginner level). Explain when React keeps component state and when it resets it. I understand components, props, state, event handlers, JSX and lists with keys.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (an unkeyed form that keeps the previous item\u2019s draft, and a draft removed with && or re-keyed every render), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
