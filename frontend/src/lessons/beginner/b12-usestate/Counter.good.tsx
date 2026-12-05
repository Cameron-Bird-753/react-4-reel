// Lesson b12, Good variant: every update builds on the one before it. "+3"
// uses the updater form, so each call receives the result of the previous call;
// the todo list and the profile form create a new array and a new object
// instead of changing the value already in state
// (docs/architecture/lessons-m6-spec.md section b12; docs/architecture/
// lesson-spec.md sections 2 and 5). Typed TypeScript: typed props, no `any`.
import { useState } from '@lab/react';

type Todo = { id: number; text: string };
type Profile = { name: string; email: string };

const INITIAL_TODOS: Todo[] = [
  { id: 1, text: 'Water the plants' },
  { id: 2, text: 'Read one page' },
];

export function Counter() {
  const [count, setCount] = useState(0);
  const [items, setItems] = useState<Todo[]>(INITIAL_TODOS);
  const [draft, setDraft] = useState('');
  const [profile, setProfile] = useState<Profile>({
    name: 'Scout',
    email: 'scout@example.test',
  });

  function addThree() {
    // Updater form: React passes each function the result of the one before.
    setCount((value) => value + 1);
    setCount((value) => value + 1);
    setCount((value) => value + 1);
  }

  function addTodo() {
    const text = draft.trim();
    if (text === '') {
      return;
    }
    // A new array: the array already in state is never changed.
    setItems([...items, { id: items.length + 1, text }]);
    setDraft('');
  }

  function rename(name: string) {
    // A new object: the email is copied in, not dropped.
    setProfile({ ...profile, name });
  }

  function changeEmail(email: string) {
    setProfile({ ...profile, email });
  }

  return (
    <div>
      <h3>Updates build on the last value</h3>
      <p>{`Count: ${count}`}</p>
      <button type="button" onClick={addThree}>
        +3
      </button>

      <h4>Todos</h4>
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

      <h4>Profile</h4>
      <label>
        Name
        <input value={profile.name} onChange={(event) => rename(event.currentTarget.value)} />
      </label>
      <label>
        Email
        <input value={profile.email} onChange={(event) => changeEmail(event.currentTarget.value)} />
      </label>
      <p>{`Profile: ${profile.name} <${profile.email}>`}</p>
    </div>
  );
}
