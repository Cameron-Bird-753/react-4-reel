// The CartPanel that lesson r02 reads (docs/architecture/
// lessons-m8-spec.md section r02): a 60-line component as file text, split into
// the six parts a reader meets from top to bottom. The code is data, never
// imported as code. The Good demo shows the parts and the question to ask at
// each one; the Bad demo reads a second fixture, a tangled version of the same
// panel, in TANGLED_SOURCE. Typed TypeScript: typed parts, no `any`.

export type ReadingPart = {
  id: string;
  label: string;
  question: string;
  colour: string;
  code: string;
};

export const CART_PANEL_PARTS: readonly ReadingPart[] = [
  {
    id: 'props',
    label: 'Props',
    question: 'Who owns this?',
    colour: '#2f6f9f',
    code: `import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';

type CartItem = { id: string; name: string; price: number };

type CartPanelProps = {
  items: CartItem[];
  status: 'loading' | 'ready' | 'error';
  onRemove: (id: string) => void;
};

export function CartPanel({ items, status, onRemove }: CartPanelProps) {`,
  },
  {
    id: 'state',
    label: 'State',
    question: 'Who owns this?',
    colour: '#8a5a2b',
    code: `  const [coupon, setCoupon] = useState('');
  const [removedId, setRemovedId] = useState<string | null>(null);`,
  },
  {
    id: 'derived',
    label: 'Derived values',
    question: 'Could this be calculated?',
    colour: '#3d7a4a',
    code: `  const subtotal = items.reduce((sum, item) => sum + item.price, 0);
  const discount = coupon === 'SAVE10' ? subtotal * 0.1 : 0;
  const total = subtotal - discount;`,
  },
  {
    id: 'effects',
    label: 'Effects',
    question: 'What does it sync with, and where is the cleanup?',
    colour: '#7a4a8a',
    code: `  useEffect(() => {
    const previousTitle = document.title;
    document.title = \`Cart (\${items.length})\`;
    return () => {
      document.title = previousTitle;
    };
  }, [items.length]);`,
  },
  {
    id: 'handlers',
    label: 'Handlers',
    question: 'What state does this change?',
    colour: '#9a5a1a',
    code: `  function handleRemove(id: string) {
    setRemovedId(id);
    onRemove(id);
  }

  function handleCoupon(event: ChangeEvent<HTMLInputElement>) {
    setCoupon(event.target.value.toUpperCase());
  }`,
  },
  {
    id: 'jsx',
    label: 'JSX',
    question: 'What is shown when empty / loading / error?',
    colour: '#2b6f6f',
    code: `  return (
    <section>
      <h2>Your cart</h2>
      {status === 'loading' && <p>Loading your cart...</p>}
      {status === 'error' && <p>The cart could not load.</p>}
      {status === 'ready' && items.length === 0 && <p>Nothing here yet.</p>}
      {status === 'ready' && items.length > 0 && (
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              {item.name}: {item.price}
              <button type="button" onClick={() => handleRemove(item.id)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <p>Total: {total.toFixed(2)}</p>
      <label>
        Coupon
        <input value={coupon} onChange={handleCoupon} />
      </label>

      {removedId !== null && <p>Removed {removedId}</p>}
    </section>
  );
}`,
  },
];

// The six parts joined in order: the whole CartPanel, exactly 60 lines.
export const CART_PANEL_SOURCE: string = CART_PANEL_PARTS.map((part) => part.code).join('\n');

// The Bad fixture: the same panel with the three tangled mistakes the lesson
// finds after "Show findings". Derived values live in state and are synced by
// an effect, a handler mutates the props array, and the list hides an `&&`
// whose left side is the array length (so an empty cart renders a 0).
export const TANGLED_SOURCE = `import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';

type CartItem = { id: string; name: string; price: number };

type CartPanelProps = {
  items: CartItem[];
  onRemove: (id: string) => void;
};

export function CartPanel(props: CartPanelProps) {
  const [coupon, setCoupon] = useState('');
  const [total, setTotal] = useState(0);
  const [removedId, setRemovedId] = useState<string | null>(null);

  useEffect(() => {
    const subtotal = props.items.reduce((sum, item) => sum + item.price, 0);
    setTotal(coupon === 'SAVE10' ? subtotal * 0.9 : subtotal);
  }, [props.items, coupon]);

  function handleRemove(id: string) {
    const index = props.items.findIndex((item) => item.id === id);
    props.items.splice(index, 1);
    setRemovedId(id);
  }

  function handleCoupon(event: ChangeEvent<HTMLInputElement>) {
    setCoupon(event.target.value.toUpperCase());
  }

  return (
    <section>
      <h2>Your cart</h2>
      <label>
        Coupon
        <input value={coupon} onChange={handleCoupon} />
      </label>
      {props.items.length && (
        <ul>
          {props.items.map((item) => (
            <li key={item.id}>
              {item.name}: {item.price}
              <button type="button" onClick={() => handleRemove(item.id)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <p>Total: {total}</p>
      {removedId && <p>Removed {removedId}</p>}
    </section>
  );
}`;

// What the reader checks in the Bad fixture: three findings, each paired with
// the question from the reading order that catches it.
export type TangledFinding = {
  id: string;
  title: string;
  question: string;
  detail: string;
  fix: string;
};

export const TANGLED_FINDINGS: readonly TangledFinding[] = [
  {
    id: 'derived-state',
    title: 'Derived total is stored in state and synced by an effect',
    question: 'Could this be calculated?',
    detail:
      'The total is computed from props.items and the coupon, then written back to state by an effect. The first render shows the old value (0 on mount) and a second render follows the effect. After a remove it stays wrong: the handler changes the same array, so [props.items, coupon] looks unchanged and the effect does not run again.',
    fix: 'Calculate the total during render from props.items and the coupon. Delete the total state and the effect that writes it.',
  },
  {
    id: 'prop-mutation',
    title: 'The remove handler mutates the items prop',
    question: 'Who owns this?',
    detail:
      'handleRemove calls props.items.splice(index, 1). The component does not own that array, so the parent data changes without the parent deciding to change it; React only renders again because setRemovedId happens to run.',
    fix: 'Call onRemove(id) and let the owner update its own state with a new array. A component never writes to its props.',
  },
  {
    id: 'and-with-number',
    title: 'The list hides an && whose left side is a number',
    question: 'What is shown when empty / loading / error?',
    detail:
      'props.items.length && (...) renders the left side when the array is empty, so a 0 appears where the list should be, and the component has no empty message at all.',
    fix: 'Compare explicitly: props.items.length > 0 && (...), or use a ternary that renders the empty message.',
  },
];
