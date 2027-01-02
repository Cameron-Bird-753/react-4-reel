// Field Guide entry: an impossible state is reachable (lessons r03 and i05,
// docs/architecture/lesson-spec.md section 11 and the seed line "Impossible
// state reachable"). The cause is the state shape r03 teaches a reader to
// notice: several independent flags that can disagree, or a status typed as a
// plain string instead of a union. The demo reuses i05's Good Checkout and its
// Bad boolean-soup variant.
import {
  booleanSoupVariant,
  goodCheckoutVariant,
} from '../../../lessons/intermediate/i05-use-reducer/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'impossible-state-reachable',
  symptom:
    'A screen shows two states at once (a spinner and an error, or an empty message and a list), or a status value that should never happen reaches the render and no branch handles it.',
  plainSymptom: 'Impossible state reachable',
  category: 'typescript',
  causes: [
    {
      cause:
        'The state is split into independent booleans such as isLoading, hasError and isDone. Each flag can be set without clearing the others, so combinations like loading and error together are reachable, and the render has to combine all of them with && and ||.',
      howToConfirm: [
        {
          tool: 'React DevTools hooks',
          steps: [
            'Select the component in React DevTools > Components and read the Hooks panel: there is a separate hook for each boolean.',
            'Make a request fail, press Try again, and read the hooks after it finishes: the error flag is still true next to the done flag, because the retry never cleared it. During the 0.2 second retry, the loading and error flags were both true.',
            'Read the JSX conditions: two booleans are rendered independently, so the screen can show both boxes.',
          ],
        },
        {
          tool: 'Editor type check',
          steps: [
            'Hover the booleans: each is typed boolean, so the checker accepts any combination of true and false.',
            'Write the status as a union instead, type Status = "idle" | "loading" | "error" | "done", and hover it: the checker now accepts only one of the four values, so an impossible combination is a type error rather than a render branch.',
          ],
        },
        {
          tool: "the i05 demo's status lines and Timeline",
          steps: [
            'Select "Bad: loading and error at once" and press Place order: the first attempt fails and the error line appears.',
            'Press "Try again": the loading line appears while the error line stays, so two status lines are on screen at once.',
            'Switch to the Good variant and repeat: the reducer moves from error to submitting to done with one status line throughout.',
          ],
        },
      ],
      fix: 'Replace the flags with one status union and set it to exactly one value on each transition: idle before a request, loading when it starts, error or done when it settles. Switch on that one value in the render, so a second state cannot be shown at the same time.',
    },
    {
      cause:
        'The status is typed as string instead of a union, so any word is accepted: a typo in a setter, a value from an API, or a branch the code never meant to handle. The render falls through to a default that shows nothing useful, and the checker reports no error.',
      howToConfirm: [
        {
          tool: 'Editor hover and Go to definition',
          steps: [
            'Hover the status state and its setter: the type is string, so the editor accepts "laoding" as readily as "loading".',
            'Go to the declaration and read it: type Status = string says nothing about the allowed values; a union would list them.',
            'Search every setStatus call and compare the strings with the branches in the render; a string with no matching branch is the impossible state that reached the screen.',
          ],
        },
        {
          tool: 'The type check (npm run typecheck, or tsc --noEmit)',
          steps: [
            'Change the annotation to a union and run the type check: every setStatus call with a word outside the union becomes an error at its call site.',
            'Add the missing branch or correct the word, then run the check again; the render now handles exactly the values the type allows.',
          ],
        },
      ],
      fix: 'Type the status as a union of the exact values, such as type Status = "idle" | "loading" | "error" | "done", and use it for both the state and any prop that carries it. The checker then rejects a typo or an extra word at the setter, and the render can switch over every member.',
    },
  ],
  demo: { good: goodCheckoutVariant, bad: booleanSoupVariant },
  concepts: ['ownership'],
  lessons: ['r03', 'i05'],
  scene: 'reducer-machine',
  learnMore: `I am learning React (intermediate level). Explain how state can reach an impossible combination, and how a status union instead of several booleans prevents it. I understand function components, props, state, useReducer and basic TypeScript union types.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
