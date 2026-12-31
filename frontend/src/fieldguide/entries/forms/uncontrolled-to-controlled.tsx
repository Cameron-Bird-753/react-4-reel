// Field Guide entry: React warns that an input changed from uncontrolled to
// controlled (lesson b13, docs/architecture/lesson-spec.md section 11 and the
// seed line "Changing an uncontrolled input to be controlled warning"). No
// demo: the section lists the entry without one, so the causes are confirmed
// with the Console, React DevTools and the Elements panel.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'uncontrolled-to-controlled',
  symptom:
    'React warns "A component is changing an uncontrolled input to be controlled": an input starts with no value and later receives one, so React first treats it as a browser-owned field and then as a state-owned field.',
  plainSymptom: 'Changing an uncontrolled input to be controlled',
  category: 'forms',
  causes: [
    {
      cause:
        'The state starts as undefined (for example useState() with no initial value), so the first render passes value={undefined} and React treats the input as uncontrolled. A later update makes the state a string, controlled by React, and the input changes kind during its lifetime.',
      howToConfirm: [
        {
          tool: 'Console',
          steps: [
            'Trigger the update that fills the field and read the warning in the Console.',
            'The warning says an uncontrolled input became controlled because its value changed from undefined to a defined value. It does not name the field.',
            'In Chrome, expand the warning and follow the link to your file where the input is created; or search for a value prop whose state has no initial value.',
          ],
        },
        {
          tool: 'React DevTools and the Elements panel',
          steps: [
            'Select the input in React DevTools > Components before the update: the value prop is undefined and the Hooks pane shows the undefined state.',
            'Trigger the update and select the input again: the value prop is now a string.',
            'In the Elements panel, check the DOM value before and after: the field went from browser-owned to React-owned.',
          ],
        },
      ],
      fix: 'Pick one kind of input and keep it for the component’s lifetime. For a controlled field, start the state with an empty string (useState("")), keep it a string (value={null} counts as uncontrolled) and always pass value plus onChange. For an uncontrolled field, use defaultValue and do not pass value later. Reset the state to a string (not undefined) when the form is cleared.',
    },
  ],
  concepts: ['data-flow'],
  lessons: ['b13'],
  learnMore: `I am learning React (beginner level). Explain the "changing an uncontrolled input to be controlled" warning. I understand components, state, controlled inputs and event handlers.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (state starting as undefined, and switching between value and defaultValue), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
