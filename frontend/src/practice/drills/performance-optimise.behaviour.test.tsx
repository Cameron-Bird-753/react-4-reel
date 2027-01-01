// The drills of the Optimisation track, run for real: each test builds the
// component of one drill and proves what its `why` says. Counts are taken with
// StrictMode off. Times are not tested; the slow part is a call counter.
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { memo, useCallback, useMemo, useReducer, useState } from 'react';
import type { ChangeEvent } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import optimiseDrills from './performance-optimise';

afterEach(cleanup);

const covered: string[] = [];
function drill(id: string, run: () => void) {
  covered.push(id);
  it(id, run);
}

// One change event per letter, as typing gives.
function type(label: string, text: string) {
  for (let length = 1; length <= text.length; length += 1) {
    fireEvent.change(screen.getByLabelText(label), { target: { value: text.slice(0, length) } });
  }
}

drill('performance-callback-wrapped-again', () => {
  type Tag = { id: string; name: string };
  const chip = vi.fn();
  const dispatches = new Set<unknown>();
  const WrappedChip = memo(function TagChip({ tag, onRemove }: { tag: Tag; onRemove: () => void }) {
    chip();
    return <button onClick={onRemove}>{tag.name}</button>;
  });
  const DirectChip = memo(function TagChip({ tag, onRemove }: { tag: Tag; onRemove: (id: string) => void }) {
    chip();
    return <button onClick={() => onRemove(tag.id)}>{tag.name}</button>;
  });
  function TagEditor({ direct }: { direct: boolean }) {
    const [tags, dispatch] = useReducer(
      (state: Tag[], action: { type: 'remove'; id: string }) => state.filter((tag) => tag.id !== action.id),
      [{ id: 'a', name: 'red' }, { id: 'b', name: 'blue' }],
    );
    dispatches.add(dispatch);
    const [draft, setDraft] = useState('');
    const removeTag = useCallback((id: string) => dispatch({ type: 'remove', id }), [dispatch]);
    return (
      <>
        <input aria-label="New tag" value={draft} onChange={(e) => setDraft(e.target.value)} />
        {tags.map((tag) =>
          direct ? (
            <DirectChip key={tag.id} tag={tag} onRemove={removeTag} />
          ) : (
            <WrappedChip key={tag.id} tag={tag} onRemove={() => removeTag(tag.id)} />
          ),
        )}
      </>
    );
  }

  const view = render(<TagEditor direct={false} />);
  chip.mockClear();
  type('New tag', 'abc');
  expect(chip).toHaveBeenCalledTimes(6);
  expect(dispatches.size).toBe(1);

  view.unmount();
  render(<TagEditor direct />);
  chip.mockClear();
  type('New tag', 'abc');
  expect(chip).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText('red'));
  expect(screen.queryByText('red')).toBeNull();
  expect(screen.queryByText('blue')).not.toBeNull();
});

drill('performance-callback-called-in-render', () => {
  const calls = vi.fn();
  function Kept({ cents }: { cents: number }) {
    const format = useCallback((value: number) => {
      calls();
      return (value / 100).toFixed(2);
    }, []);
    return <strong>{format(cents)}</strong>;
  }
  function Plain({ cents }: { cents: number }) {
    const format = (value: number) => (value / 100).toFixed(2);
    return <strong>{format(cents)}</strong>;
  }
  const page = (cents: number) => <><Kept cents={cents} /><Plain cents={cents} /></>;
  const { container, rerender } = render(page(1250));
  rerender(page(1250));
  expect(calls).toHaveBeenCalledTimes(2);
  expect(container.innerHTML).toBe('<strong>12.50</strong><strong>12.50</strong>');
  rerender(page(999));
  expect(container.innerHTML).toBe('<strong>9.99</strong><strong>9.99</strong>');
});

drill('performance-callback-cart-loses-items', () => {
  const grid = vi.fn();
  const ProductGrid = memo(function ProductGrid({ onAdd }: { onAdd: (name: string) => void }) {
    grid();
    return ['tea', 'coffee'].map((name) => <button key={name} onClick={() => onAdd(name)}>{name}</button>);
  });
  function Shop({ fixed }: { fixed: boolean }) {
    const [cart, setCart] = useState<string[]>([]);
    const stale = useCallback((name: string) => {
      setCart([...cart, name]);
      // eslint-disable-next-line react-hooks/exhaustive-deps -- the bug of the drill
    }, []);
    const functional = useCallback((name: string) => {
      setCart((current) => [...current, name]);
    }, []);
    return (
      <>
        <p>In the cart: {cart.join(', ')}</p>
        <ProductGrid onAdd={fixed ? functional : stale} />
      </>
    );
  }
  const shop = (fixed: boolean) => {
    const view = render(<Shop fixed={fixed} />);
    grid.mockClear();
    fireEvent.click(screen.getByText('tea'));
    fireEvent.click(screen.getByText('coffee'));
    const text = view.container.querySelector('p')?.textContent;
    view.unmount();
    return text;
  };
  expect(shop(false)).toBe('In the cart: coffee');
  expect(shop(true)).toBe('In the cart: tea, coffee');
  expect(grid).not.toHaveBeenCalled();
});

drill('performance-callback-honest-deps', () => {
  const button = vi.fn();
  const sendMessage = vi.fn();
  const SendButton = memo(function SendButton({ onSend }: { onSend: () => void }) {
    button();
    return <button onClick={onSend}>Send</button>;
  });
  function Composer({ roomId, honest }: { roomId: string; honest: boolean }) {
    const [message, setMessage] = useState('');
    const complete = useCallback(() => {
      sendMessage(roomId, message);
    }, [roomId, message]);
    const short = useCallback(() => {
      sendMessage(roomId, message);
      // eslint-disable-next-line react-hooks/exhaustive-deps -- what the colleague wants
    }, [roomId]);
    return (
      <>
        <textarea aria-label="Message" value={message} onChange={(e) => setMessage(e.target.value)} />
        <SendButton onSend={honest ? complete : short} />
      </>
    );
  }
  const view = render(<Composer roomId="tea" honest />);
  button.mockClear();
  type('Message', 'hello');
  expect(button).toHaveBeenCalledTimes(5);
  fireEvent.click(screen.getByText('Send'));
  expect(sendMessage).toHaveBeenLastCalledWith('tea', 'hello');

  view.unmount();
  render(<Composer roomId="tea" honest={false} />);
  button.mockClear();
  type('Message', 'hello');
  expect(button).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText('Send'));
  expect(sendMessage).toHaveBeenLastCalledWith('tea', '');
});

drill('performance-memo-default-array', () => {
  const placeWords = vi.fn((words: string[]) => words.join(' '));
  const NONE: string[] = [];
  function Inline({ words, hidden = [] }: { words: string[]; hidden?: string[] }) {
    const layout = useMemo(() => placeWords(words.filter((word) => !hidden.includes(word))), [words, hidden]);
    return <p>{layout}</p>;
  }
  function Constant({ words, hidden = NONE }: { words: string[]; hidden?: string[] }) {
    const layout = useMemo(() => placeWords(words.filter((word) => !hidden.includes(word))), [words, hidden]);
    return <p>{layout}</p>;
  }
  const words = ['sun', 'moon'];
  const runs = (Cloud: typeof Inline) => {
    placeWords.mockClear();
    const view = render(<Cloud words={words} />);
    view.rerender(<Cloud words={words} />);
    view.rerender(<Cloud words={words} />);
    view.unmount();
    return placeWords.mock.calls.length;
  };
  expect(runs(Inline)).toBe(3);
  expect(runs(Constant)).toBe(1);
  // memo on the component is not what the cache needs; the list decides.
  const own = ['sun'];
  placeWords.mockClear();
  const view = render(<Inline words={words} hidden={own} />);
  view.rerender(<Inline words={words} hidden={own} />);
  expect(placeWords).toHaveBeenCalledTimes(1);
});

drill('performance-memo-works-as-planned', () => {
  type Player = { name: string; points: number };
  type Column = 'name' | 'points';
  const sorting = vi.fn();
  const sortPlayers = (players: Player[], column: Column) =>
    [...players].sort((a, b) => (a[column] < b[column] ? -1 : 1));
  function Scoreboard({ players, honest }: { players: Player[]; honest: boolean }) {
    const [column, setColumn] = useState<Column>('name');
    const [note, setNote] = useState('');
    const sorted = useMemo(
      () => {
        sorting();
        return sortPlayers(players, column);
      },
      // eslint-disable-next-line react-hooks/exhaustive-deps -- the second list is the wrong answer
      honest ? [players, column] : [players, 'name'],
    );
    return (
      <>
        <input aria-label="Note" value={note} onChange={(e) => setNote(e.target.value)} />
        <button onClick={() => setColumn('points')}>Points</button>
        <p>{sorted.map((player) => player.name).join(' ')}</p>
      </>
    );
  }
  const players = [{ name: 'Ada', points: 9 }, { name: 'Bo', points: 2 }];
  const view = render(<Scoreboard players={players} honest />);
  type('Note', 'abc');
  expect(sorting).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByText('Points'));
  expect(sorting).toHaveBeenCalledTimes(2);
  expect(screen.queryByText('Bo Ada')).not.toBeNull();

  view.unmount();
  render(<Scoreboard players={players} honest={false} />);
  fireEvent.click(screen.getByText('Points'));
  expect(screen.queryByText('Ada Bo')).not.toBeNull();
});

drill('performance-memo-start-value', () => {
  const parseDocument = vi.fn((text: string) => ({ text }));
  const parts = vi.fn();
  const setters = new Set<unknown>();
  const Toolbar = memo(function Toolbar({ onChange }: { onChange: unknown }) {
    parts();
    setters.add(onChange);
    return null;
  });
  const Preview = memo(function Preview({ doc }: { doc: { text: string } }) {
    parts();
    return <p>{doc.text}</p>;
  });
  function Editor({ savedText, lazy }: { savedText: string; lazy: boolean }) {
    const [doc, setDoc] = useState(lazy ? () => parseDocument(savedText) : parseDocument(savedText));
    const [title, setTitle] = useState('');
    return (
      <>
        <input aria-label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Toolbar onChange={setDoc} />
        <Preview doc={doc} />
      </>
    );
  }
  const view = render(<Editor savedText="old" lazy={false} />);
  parts.mockClear();
  type('Title', 'abc');
  expect(parseDocument).toHaveBeenCalledTimes(4);
  expect(parts).not.toHaveBeenCalled();
  expect(setters.size).toBe(1);
  // Only the first result is used: a new text does not change the page.
  view.rerender(<Editor savedText="new" lazy={false} />);
  expect(screen.queryByText('old')).not.toBeNull();

  view.unmount();
  parseDocument.mockClear();
  render(<Editor savedText="old" lazy />);
  type('Title', 'abc');
  expect(parseDocument).toHaveBeenCalledTimes(1);
});

drill('performance-memo-slow-click', () => {
  const order: string[] = [];
  const buildReport = (rows: string[]) => {
    order.push('build');
    return rows.join();
  };
  const ExportButton = memo(function ExportButton({ rows }: { rows: string[] }) {
    order.push('render');
    function handleClick() {
      buildReport(rows);
      order.push('download');
    }
    return <button type="button" onClick={handleClick}>Export</button>;
  });
  const rows = ['a'];
  const view = render(<ExportButton rows={rows} />);
  view.rerender(<ExportButton rows={rows} />);
  expect(order).toEqual(['render']);
  // The click builds the report with no render at all, and does not return
  // before the work is done: that is the time the page stands still.
  fireEvent.click(screen.getByText('Export'));
  expect(order).toEqual(['render', 'build', 'download']);
});

drill('performance-typing-state-in-hook', () => {
  const map = vi.fn();
  const address = { city: 'here' };
  function useField() {
    const [value, setValue] = useState('');
    const onChange = (e: ChangeEvent<HTMLInputElement>) => setValue(e.target.value);
    return { value, onChange };
  }
  function DeliveryMap({ address: to }: { address: { city: string } }) {
    map();
    return <p>{to.city}</p>;
  }
  const MemoMap = memo(DeliveryMap);
  function CheckoutPage({ Map }: { Map: typeof MemoMap | typeof DeliveryMap }) {
    const coupon = useField();
    return <main><input aria-label="Coupon" {...coupon} /><Map address={address} /></main>;
  }
  function CouponBox() {
    const coupon = useField();
    return <input aria-label="Coupon" {...coupon} />;
  }
  const renders = (page: React.ReactElement) => {
    const view = render(page);
    map.mockClear();
    type('Coupon', 'SALE');
    expect(screen.getByLabelText<HTMLInputElement>('Coupon').value).toBe('SALE');
    view.unmount();
    return map.mock.calls.length;
  };
  expect(renders(<CheckoutPage Map={DeliveryMap} />)).toBe(4);
  expect(renders(<CheckoutPage Map={MemoMap} />)).toBe(0);
  expect(renders(<main><CouponBox /><DeliveryMap address={address} /></main>)).toBe(0);
});

drill('performance-typing-small-form', () => {
  const field = vi.fn();
  const onSignIn = vi.fn();
  const setters = new Set<unknown>();
  type FieldProps = { label: string; type?: string; value: string; onChange: (value: string) => void };
  function TextField({ label, type: kind = 'text', value, onChange }: FieldProps) {
    field(label);
    setters.add(onChange);
    return <input aria-label={label} type={kind} value={value} onChange={(e) => onChange(e.target.value)} />;
  }
  function SignInForm() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const ready = email !== '' && password !== '';
    return (
      <form onSubmit={(e) => { e.preventDefault(); onSignIn(email, password); }}>
        <TextField label="Email" value={email} onChange={setEmail} />
        <TextField label="Password" type="password" value={password} onChange={setPassword} />
        <button disabled={!ready}>Sign in</button>
      </form>
    );
  }
  render(<SignInForm />);
  const button = screen.getByText<HTMLButtonElement>('Sign in');
  field.mockClear();
  type('Email', 'abc');
  expect(field).toHaveBeenCalledTimes(6);
  expect(button.disabled).toBe(true);
  type('Password', 'x');
  expect(button.disabled).toBe(false);
  fireEvent.click(button);
  expect(onSignIn).toHaveBeenCalledWith('abc', 'x');
  expect(setters.size).toBe(2);
});

drill('performance-list-hidden-rows', () => {
  const row = vi.fn();
  const stations = Array.from({ length: 200 }, (_, id) => ({ id, name: id < 5 ? `north ${id}` : `south ${id}` }));
  function StationRow({ name }: { name: string }) {
    row();
    return name;
  }
  function StationList({ query, filter }: { query: string; filter: boolean }) {
    const shown = filter ? stations.filter((station) => station.name.includes(query)) : stations;
    return (
      <ul>
        {shown.map((station) => (
          <li key={station.id} hidden={!station.name.includes(query)}><StationRow name={station.name} /></li>
        ))}
      </ul>
    );
  }
  const { container, rerender } = render(<StationList query="" filter={false} />);
  row.mockClear();
  rerender(<StationList query="north" filter={false} />);
  expect(row).toHaveBeenCalledTimes(200);
  expect(container.querySelectorAll('li')).toHaveLength(200);
  expect(container.querySelectorAll('li:not([hidden])')).toHaveLength(5);

  row.mockClear();
  rerender(<StationList query="north" filter />);
  expect(row).toHaveBeenCalledTimes(5);
  expect(container.querySelectorAll('li')).toHaveLength(5);
  rerender(<StationList query="" filter />);
  expect(container.querySelectorAll('li')).toHaveLength(200);
});

drill('performance-list-needless-window', () => {
  const ROW = 40;
  const settings = Array.from({ length: 35 }, (_, id) => ({ id, name: id === 20 ? 'Privacy' : `Setting ${id}` }));
  const SettingRow = memo(function SettingRow({ name }: { name: string }) {
    return <li>{name}</li>;
  });
  function SettingsList({ all }: { all: boolean }) {
    const [top, setTop] = useState(0);
    const first = Math.floor(top / ROW);
    const shown = all ? settings : settings.slice(first, first + 12);
    return (
      <div data-testid="box" onScroll={(e) => setTop(e.currentTarget.scrollTop)}>
        <ul>{shown.map((setting) => <SettingRow key={setting.id} name={setting.name} />)}</ul>
      </div>
    );
  }
  // SettingRow is in memo, as choice 1 wants, and the row is still missing.
  const { container, rerender } = render(<SettingsList all={false} />);
  expect(container.querySelectorAll('li')).toHaveLength(12);
  expect(container.textContent).not.toContain('Privacy');
  const box = screen.getByTestId('box');
  box.scrollTop = 15 * ROW;
  fireEvent.scroll(box);
  expect(container.textContent).toContain('Privacy');
  expect(container.textContent).not.toContain('Setting 0');

  box.scrollTop = 0;
  fireEvent.scroll(box);
  rerender(<SettingsList all />);
  expect(container.querySelectorAll('li')).toHaveLength(35);
  expect(container.textContent).toContain('Privacy');
});

it('covers every drill of the track', () => {
  expect([...covered].sort()).toEqual(optimiseDrills.map((each) => each.id).sort());
});
