// Field Guide entry: ref.current is null (lesson i04, docs/architecture/
// lesson-spec.md section 11 and the seed line "ref.current is null -> read
// during render / before mount; conditional element"). The demo reuses i04's
// Good EditDialog and its Bad ref read during render.
import {
  goodEditDialogVariant,
  refReadInRenderVariant,
} from '../../../lessons/intermediate/i04-use-ref/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'ref-current-is-null',
  symptom:
    'A ref is null: reading ref.current or ref.current.value throws "Cannot read properties of null", or a focus or measure call silently does nothing because the ref was still empty when it ran.',
  plainSymptom: 'ref.current is null',
  category: 'dom-refs',
  causes: [
    {
      cause:
        'The ref is read during render, before the commit that attaches it. React fills a DOM ref after the node exists and sets it back to null when the node is removed, so during the first render current is null. Reading .value or calling .focus() there reads an empty slot; a non-null assertion only silences the type checker, not the runtime.',
      howToConfirm: [
        {
          tool: "this entry's demo and the Console",
          steps: [
            'Select the Bad "ref read during render" variant: the panel shows the null read it caught, "Cannot read properties of null (reading \'value\')".',
            'Select the Good variant and log document.activeElement after opening the dialog: the effect ran after the commit, so focus is already in the first field.',
            'In Sources, add a logpoint for inputRef.current on the line of the Bad demo that reads it, reset the demo, then type one character: it logs null first and the input element afterwards.',
          ],
        },
        {
          tool: 'React DevTools > Components and the source',
          steps: [
            'Select the component and read the Hooks panel: useRef shows the current object, null on the first render and the input after the commit.',
            'Search the component for ".current" in the render body, above the return statement; that is the read that runs too early.',
            'Check that the call that needs the node is inside an effect or an event handler, not in the render body.',
          ],
        },
      ],
      fix: 'Read the ref after the commit: in an effect, a layout effect, or an event handler. Guard the null case (if (!ref.current) return;) and call ref.current.focus() from the effect that runs when the dialog opens, as the Good demo does.',
    },
    {
      cause:
        'The ref is attached to an element that is not in the tree, for example a conditionally rendered input or a branch that is hidden, so it never receives a node. A node that unmounts also sets current back to null while an older callback or timeout still reads it.',
      howToConfirm: [
        {
          tool: 'Elements panel and the DOM panel (this lab)',
          steps: [
            'Select the element the ref is attached to: if it is not in the Elements tree, the ref cannot point at it.',
            'Watch the DOM panel while the condition flips: the node is removed, so the ref is null again on the next commit.',
            'Search for a read that happens in a setTimeout, a promise callback or an event handler with no null guard.',
          ],
        },
        {
          tool: 'the component source',
          steps: [
            'Follow the ref variable: where is the element with ref={thatRef} rendered, and under which condition?',
            'Compare the moment the read runs with the moment the element is shown; if the read runs first, the ref is still null.',
          ],
        },
      ],
      fix: 'Attach the ref only to an element that is actually rendered when you need it, or use a callback ref so the code runs as soon as React attaches the node. After an await, a timeout or an event, check that the node is still there before reading it.',
    },
  ],
  demo: { good: goodEditDialogVariant, bad: refReadInRenderVariant },
  concepts: ['semantic-dom'],
  lessons: ['i04'],
  learnMore: `I am learning React (intermediate level). Explain why ref.current is null. I understand useRef, DOM refs, render versus commit, and effects.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a ref read during render, and a ref on a conditional element), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
