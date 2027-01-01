// Field Guide entry: event handler type errors (lesson r03,
// docs/architecture/lesson-spec.md section 11 and the seed line "Event handler
// type errors"). No demo: the section lists the entry with lesson r03 but asks
// for no demo. The causes are the two type mistakes a reader meets in React
// event code: the wrong event type, and reading target when currentTarget is
// the element the handler is attached to.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'event-handler-type-errors',
  symptom:
    'The editor reports a type error on an event handler, or the handler reads a property the event does not have, such as value on a click or key on a change.',
  plainSymptom: 'Event handler type errors',
  category: 'typescript',
  causes: [
    {
      cause:
        'The handler is annotated with the wrong event type: ChangeEvent<HTMLInputElement> on a button click, MouseEvent on an input change, or a bare Event that has no value property. The JSX still expects a handler for that element, so the checker reports that the handler does not match, or accepts the annotation and reports the missing property inside the handler.',
      howToConfirm: [
        {
          tool: 'Editor hover and Go to definition',
          steps: [
            'Hover the event parameter in the handler and read its type; hover the JSX prop (onClick, onChange) and read the handler type it expects.',
            'If the two event types differ, Go to definition on the prop to see the expected type, or delete the annotation and let TypeScript infer it from the JSX.',
            'Read the error inside the handler: a property such as event.target.value or event.key exists only on some event types, which names the mismatch.',
          ],
        },
        {
          tool: 'The type check (npm run typecheck, or tsc --noEmit)',
          steps: [
            'Run the type check and read the error line: it names the handler and the expected event type.',
            'Replace the annotation with the type the prop expects, or remove the annotation so the parameter is inferred from the JSX.',
            'Run the check again: the error is gone and event.target.value is typed as the string an input gives.',
          ],
        },
      ],
      fix: 'Use the event type that matches the element: ChangeEvent<HTMLInputElement> for an input change, MouseEvent<HTMLButtonElement> for a button click, SubmitEvent<HTMLFormElement> for a form submit (React 19 types mark the older FormEvent as deprecated; React 18 types only have FormEvent). Prefer letting TypeScript infer the parameter from the JSX handler prop, and read the type only when the handler is passed to something untyped.',
    },
    {
      cause:
        'The handler reads event.target when it means the element the handler is attached to. target is the element that started the event, which can be a child, so on a click it is typed only as EventTarget, while currentTarget is always the element the handler is on; reading a value from target makes the checker complain or, worse, reads a different element at runtime.',
      howToConfirm: [
        {
          tool: 'Editor hover',
          steps: [
            'Hover event.target and event.currentTarget in a click handler: target is only an EventTarget, currentTarget is the element the handler is attached to. (In a change handler on an input, React types both as the input.)',
            'Read the error at event.target.value: the checker says the property does not exist on the target type.',
            'Change target to currentTarget and hover again: the type is the input or button the handler is on, and value is typed.',
          ],
        },
        {
          tool: 'Console (this bug at runtime)',
          steps: [
            'Click a child element inside the button and log event.target and event.currentTarget; target is the child that was clicked, currentTarget is the button.',
            'Read the value the handler used: reading it from target reads the child, which may have no value at all.',
          ],
        },
      ],
      fix: 'Read event.currentTarget in a React event handler: it is the element the handler is attached to, and React types it from the JSX. Keep target only when the handler genuinely needs the element that started the event, and narrow its type before reading it.',
    },
  ],
  concepts: ['data-flow'],
  lessons: ['r03'],
  learnMore: `I am learning React (reading level). Explain React event handler types: ChangeEvent, MouseEvent, SubmitEvent, event.target and event.currentTarget. I understand function components, props, state and basic TypeScript annotations.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
