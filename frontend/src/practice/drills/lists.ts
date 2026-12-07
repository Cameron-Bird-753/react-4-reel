// Lists drills: docs/architecture/practice-spec.md section 2. Each drill
// trains the Field Guide entry named by `entryId`.
import type { Drill } from '../types';

const drills: Drill[] = [
  {
    id: 'lists-duplicate-keys',
    entryId: 'duplicate-key-items-vanish',
    snippet: `function TodoList({ todos }: { todos: { label: string }[] }) {
  return (
    <ul>
      {todos.map((todo) => (
        <li key={todo.label}>{todo.label}</li>
      ))}
    </ul>
  );
}`,
    question: 'Two todos have the same label. What can React do with the duplicate keys?',
    choices: [
      'Throw an error and stop rendering.',
      'Sort the list so the duplicate keys become unique.',
      'Reuse one key for both rows, which can render or update the wrong item.',
      'Render both rows correctly because a key is optional.',
    ],
    answer: 2,
    why: 'Keys must be unique among siblings. Duplicate keys make reconciliation match the wrong element, so rows can vanish or show another item; use a stable unique id instead of the label.',
  },
  {
    id: 'lists-missing-key',
    entryId: 'missing-key-warning',
    snippet: `function Rows({ values }: { values: string[] }) {
  return (
    <ul>
      {values.map((value) => (
        <li>{value}</li>
      ))}
    </ul>
  );
}`,
    question: 'What does React warn about, and why does it matter?',
    choices: [
      'Each list item needs a key so React can tell the items apart when the list changes.',
      'li elements cannot be rendered from map.',
      'values must be stored in state.',
      'The list must be sorted before rendering.',
    ],
    answer: 0,
    why: 'Without a key React falls back to the index, warns in development, and reuses elements by position; after an insert or reorder, state and DOM can attach to the wrong row. Give each item a stable key.',
  },
];

export default drills;
