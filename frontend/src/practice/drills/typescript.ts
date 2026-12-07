// TypeScript drills: docs/architecture/practice-spec.md section 2. Each drill
// trains the Field Guide entry named by `entryId`.
import type { Drill } from '../types';

const drills: Drill[] = [
  {
    id: 'typescript-change-event',
    entryId: 'event-handler-type-errors',
    snippet: `function SearchBox() {
  const [query, setQuery] = useState('');

  function handleChange(event: Event) {
    setQuery(event.target.value);
  }

  return <input value={query} onChange={handleChange} />;
}`,
    question: 'Why does the type check fail on event.target.value?',
    choices: [
      "A DOM Event's target is EventTarget, which has no value; type the handler for an HTMLInputElement change event.",
      'value is not a property of strings.',
      'onChange expects a click event.',
      'useState cannot hold strings.',
    ],
    answer: 0,
    why: 'Type the parameter as React.ChangeEvent<HTMLInputElement> (or use ChangeEventHandler<HTMLInputElement>), so target is the input and value is a string. A general Event is too wide for what the handler actually receives.',
  },
  {
    id: 'typescript-impossible-state',
    entryId: 'impossible-state-reachable',
    snippet: `type State = {
  loading: boolean;
  data: string[] | null;
  error: string | null;
};

const [state, setState] = useState<State>({
  loading: false,
  data: null,
  error: null,
});`,
    question: 'Why can the screen show a spinner, data and an error at the same time?',
    choices: [
      'React batches the three fields separately.',
      'The initial state is missing a field.',
      'The type allows every combination of three independent fields, including impossible ones; model the state as a union of loading, success and error.',
      'loading must be a string instead of a boolean.',
    ],
    answer: 2,
    why: 'With three independent optional fields every combination type-checks, so nothing stops a render from showing contradictory states. Use a discriminated union (idle | loading | success | error) or useReducer and set one state at a time.',
  },
];

export default drills;
