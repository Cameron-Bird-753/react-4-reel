// Lesson b12, Bad variant: "Add todo" pushes into the array that is already in
// state and then sets the same array again. React compares the new value with
// the old one, sees the same array, and does not update the screen: the new item
// shows only when something else causes a render (docs/architecture/lessons-m6-spec.md section b12;
// docs/architecture/lesson-spec.md sections 5 and 11). Typed TypeScript: typed
// props, no `any`.
import { useState } from '@lab/react';

type Todo = { id: number; text: string };

export function MutateArray() {
  // A fresh literal on mount: the demo starts clean in every session.
  const [items, setItems] = useState<Todo[]>([
    { id: 1, text: 'Water the plants' },
    { id: 2, text: 'Read one page' },
  ]);
  const [draft, setDraft] = useState('');
  const [forced, setForced] = useState(0);

  function addTodo() {
    const text = draft.trim();
    if (text === '') {
      return;
    }
    // The array in state is changed in place, then set back into state.
    items.push({ id: items.length + 1, text });
    setItems(items);
  }

  return (
    <div>
      <h3>Mutate the array</h3>
      <ul>
        {items.map((todo) => (
          <li key={todo.id}>{todo.text}</li>
        ))}
      </ul>
      <label>
        New todo
        <input value={draft} onChange={(event) => setDraft(event.currentTarget.value)} />
      </label>
      <button type="button" onClick={addTodo}>
        Add todo
      </button>
      <button type="button" onClick={() => setForced((value) => value + 1)}>
        Force a render
      </button>
      <p>{`Renders forced: ${forced}`}</p>
    </div>
  );
}
