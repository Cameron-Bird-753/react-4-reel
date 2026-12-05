// Field Guide entry: rendering an object instead of text (lesson b20,
// docs/architecture/lesson-spec.md section 11 and the seed line "Objects are
// not valid as a React child"). A React element's children must be renderable
// values; an object or a Date is not, so React throws during render.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'objects-not-valid-child',
  symptom:
    'The page goes blank and the Console says "Objects are not valid as a React child (found: object with keys ...)", or an error boundary catches the error and shows its fallback.',
  plainSymptom: 'Objects are not valid as a React child',
  category: 'errors',
  causes: [
    {
      cause:
        'A JSX expression renders the whole object where a single value is expected: {product} instead of {product.name}. The object comes from props or state, so it is not a string, number, null or element, and React cannot turn it into a text node.',
      howToConfirm: [
        {
          tool: 'Console (the error message)',
          steps: [
            'Read the first line: it names the object and often its keys, which is enough to recognise which value was rendered by mistake.',
            'Click the file:line link to open the component that produced the JSX, and find the expression in curly braces.',
            'Compare with the same place in the Good variant: it renders a property of the object, not the object.',
          ],
        },
        {
          tool: 'React DevTools > Components',
          steps: [
            'Select the component that throws and read its hooks and props: the object copy is visible there.',
            'Find the field the screen needs (a name, a price, a label) and render that field instead of the object.',
          ],
        },
      ],
      fix: 'Render a primitive from the object: {product.name}, {price.toFixed(2)}, or map an array to elements. If the raw data is only for development, pass it through JSON.stringify in a console.log, never into JSX.',
    },
    {
      cause:
        'A Date instance is rendered directly, for example {createdAt}. A Date is an object, so the same rule applies even though it prints nicely when logged to the Console.',
      howToConfirm: [
        {
          tool: 'Console',
          steps: [
            'Read the error detail: it usually says "found: object" rather than showing a readable date.',
            'Log the value with console.log(value instanceof Date, value) next to the JSX: the first argument prints true for a Date.',
            'Look at the state or prop where the date was stored: the field holds a Date object, not a string.',
          ],
        },
        {
          tool: 'the component source',
          steps: [
            'Find the value in the render output and check how it was created: new Date(...), a parsed JSON date or a formatted string.',
            'If it is a Date, format it where it is rendered, or store the formatted string when the data enters the component.',
          ],
        },
      ],
      fix: 'Format the date before it reaches JSX: {createdAt.toLocaleDateString()} or a stored string. Keep the Date object for calculations and render its formatted text.',
    },
  ],
  concepts: ['data-flow'],
  lessons: ['b20'],
  learnMore: `I am learning React (beginner level). Explain "Objects are not valid as a React child" and what JSX can render. I understand components, props, state and JSX expressions.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (rendering an object and rendering a Date), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
