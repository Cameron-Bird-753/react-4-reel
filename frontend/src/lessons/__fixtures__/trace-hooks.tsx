// Demo fixtures for the traced hook tests (engine-spec section 6). Every
// non-test `.tsx` file here is a demo file, so its JSX goes through the lab
// runtime; a test that wants the hooks traced renders it through
// `traceComponent` (there is no wrapper when a test renders it directly).
import { createContext } from 'react';
import {
  useCallback,
  useContext,
  useMemo,
  useReducer,
  useRef,
  useState,
} from '@lab/react';

export const ProbeContext = createContext('plain');

export function HooksProbe() {
  const [count, setCount] = useState(2); // hook 1: state
  const [total, dispatch] = useReducer((state: number, by: number) => state + by, 10); // hook 2: reducer
  const renders = useRef(0); // hook 3: ref
  const doubled = useMemo(() => count * 2, [count]); // hook 4: memo
  const label = useCallback(() => `count ${count}`, [count]); // hook 5: callback
  const theme = useContext(ProbeContext); // hook 6: context

  return (
    <div>
      <p>{`count:${count} total:${total} doubled:${doubled} renders:${renders.current} theme:${theme} label:${label()}`}</p>
      <button type="button" onClick={() => setCount(count + 1)}>
        Add one
      </button>
      <button type="button" onClick={() => setCount(7)}>
        Set seven
      </button>
      <button type="button" onClick={() => dispatch(3)}>
        Add three
      </button>
    </div>
  );
}

// Proves that the traced setter and dispatch keep the identity React gave the
// hook, across renders (engine-spec section 6).
export function StableHandles({
  onHandles,
}: {
  onHandles: (setCount: unknown, dispatch: unknown) => void;
}) {
  const [count, setCount] = useState(0);
  const [total, dispatch] = useReducer((state: number, by: number) => state + by, 0);
  onHandles(setCount, dispatch);

  return (
    <button
      type="button"
      onClick={() => {
        setCount((value) => value + 1);
        dispatch(1);
      }}
    >
      {`count:${count} total:${total}`}
    </button>
  );
}
