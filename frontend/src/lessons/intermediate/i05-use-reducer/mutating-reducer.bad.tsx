// Lesson i05, Bad variant 2: the reducer changes the state object in place and
// returns that same object. React compares the old and new state with Object.is,
// sees the same reference and skips the re-render, so the screen keeps the
// numbers from the last committed render
// (docs/architecture/lessons-m13-spec.md section i05).
import { useReducer } from '@lab/react';

type State = { count: number; history: string[] };
type Action = { type: 'add' };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'add':
      // bad: mutate the previous state and hand the same object back.
      state.count += 1;
      state.history.push(`click ${state.count}`);
      return state;
    default:
      return state;
  }
}

export function MutatingReducer() {
  // A fresh initial object per mount, so the mutation cannot leak between demos.
  const [state, dispatch] = useReducer(reducer, { count: 0, history: [] });

  return (
    <div>
      <h3>Reducer that mutates the state</h3>
      <p>Clicks: {state.count}</p>
      <button type="button" onClick={() => dispatch({ type: 'add' })}>
        Add one
      </button>
      <p>
        Click Add one: the reducer runs and changes the object, but it returns the
        same object, so React sees no change and does not re-render the screen.
      </p>
    </div>
  );
}
