// Forms drills: docs/architecture/practice-spec.md section 2. Each drill
// trains the Field Guide entry named by `entryId`.
import type { Drill } from '../types';

const drills: Drill[] = [
  {
    id: 'forms-number-string',
    entryId: 'number-input-gives-string',
    snippet: `function Quantity() {
  const [qty, setQty] = useState<number | string>(0);

  return (
    <input
      type="number"
      value={qty}
      onChange={(event) => setQty(event.target.value)}
    />
  );
}`,
    question: 'What does the state hold after the learner types 2?',
    choices: [
      'The number 2, because type="number" converts it.',
      'The string "2", so later arithmetic can concatenate instead of add.',
      'null, because the value is invalid until the form is submitted.',
      'An array of digits.',
    ],
    answer: 1,
    why: 'event.target.value is always a string. Convert it (Number(event.target.value) or event.target.valueAsNumber) before storing it, and handle the empty field.',
  },
  {
    id: 'forms-submit-reload',
    entryId: 'page-reloads-on-submit',
    snippet: `function NameForm() {
  const [name, setName] = useState('');

  function handleSubmit() {
    saveName(name);
  }

  return (
    <form onSubmit={handleSubmit}>
      <input value={name} onChange={(event) => setName(event.target.value)} />
      <button type="submit">Save</button>
    </form>
  );
}`,
    question: 'What happens when the learner clicks Save?',
    choices: [
      "The browser performs the form's default submit, so the page navigates or reloads; call event.preventDefault() in the handler.",
      'saveName runs twice because of StrictMode.',
      'The input is cleared automatically.',
      'React blocks the browser default for onSubmit.',
    ],
    answer: 0,
    why: "A submit handler must stop the browser's default submit when the app handles it. Call event.preventDefault() (or use a button type=\"button\" for a control that is not a form submit).",
  },
];

export default drills;
