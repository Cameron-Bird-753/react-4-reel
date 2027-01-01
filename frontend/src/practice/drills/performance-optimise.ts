// Performance drills for the Optimisation track: docs/architecture/practice-spec.md
// section 2. Two per Field Guide entry. In some of them the code is fine, or the
// best change is to take the optimisation out.
import type { Drill } from '../types';

const drills: Drill[] = [
  {
    id: 'performance-callback-wrapped-again',
    entryId: 'usecallback-no-effect',
    snippet: `// TagChip is wrapped in memo
function TagEditor({ tags, dispatch }: TagEditorProps) {
  const [draft, setDraft] = useState('');
  const removeTag = useCallback(
    (id: string) => dispatch({ type: 'remove', id }),
    [dispatch],
  );

  return (
    <>
      <input aria-label="New tag" value={draft} onChange={(e) => setDraft(e.target.value)} />
      {tags.map((tag) => (
        <TagChip key={tag.id} tag={tag} onRemove={() => removeTag(tag.id)} />
      ))}
    </>
  );
}`,
    question: 'dispatch comes from useReducer and the tags stay the same. Why does every TagChip still render on each key?',
    choices: [
      'dispatch is a new function on each render, so removeTag is new as well.',
      'removeTag is stable, but each chip gets a new arrow function around it. Pass removeTag itself and let the chip call it with its id.',
      'memo does not work for components that are made in a map.',
    ],
    answer: 1,
    why: 'memo compares the prop that arrives, and that is the arrow function written in the JSX, new on each render. With onRemove={removeTag} all props stay equal, and typing a new tag leaves the chips alone.',
  },
  {
    id: 'performance-callback-called-in-render',
    entryId: 'usecallback-no-effect',
    snippet: `function PriceTag({ cents }: { cents: number }) {
  const format = useCallback(
    (value: number) => (value / 100).toFixed(2),
    [],
  );

  return <strong>{format(cents)}</strong>;
}`,
    question: 'A shop page shows 200 of these. What would you do with useCallback here?',
    choices: [
      'Remove it. format is called right here and nobody compares it, so a plain function does the same job.',
      'Keep it. Without it, format would calculate the same price again and again.',
      'Add cents to the list, or the price on the page will be old.',
    ],
    answer: 0,
    why: 'useCallback keeps the function, not its result: format(cents) runs on each render either way. The user sees no difference without it, and the code is shorter. The price is never old, because cents comes in as an argument.',
  },
  {
    id: 'performance-callback-cart-loses-items',
    entryId: 'callback-old-value',
    snippet: `function Shop() {
  const [cart, setCart] = useState<string[]>([]);
  const addToCart = useCallback((name: string) => {
    setCart([...cart, name]);
  }, []);

  return (
    <>
      <p>In the cart: {cart.join(', ')}</p>
      <ProductGrid onAdd={addToCart} />
    </>
  );
}`,
    question: 'The user adds tea and then coffee. What does the page show?',
    choices: [
      '"tea, coffee"',
      '"tea", because the second call is skipped',
      '"coffee", because the function still has the empty cart of the first render',
    ],
    answer: 2,
    why: 'Each call starts from the empty cart of the first render, so the newest product replaces all others and the user loses tea. Use setCart((current) => [...current, name]); then the empty list is right and the function stays the same.',
  },
  {
    id: 'performance-callback-honest-deps',
    entryId: 'callback-old-value',
    snippet: `// SendButton is wrapped in memo and takes less than 1 ms
function Composer({ roomId }: { roomId: string }) {
  const [message, setMessage] = useState('');
  const send = useCallback(() => {
    postMessage(roomId, message);
  }, [roomId, message]);

  return (
    <>
      <textarea
        aria-label="Message"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />
      <SendButton onSend={send} />
    </>
  );
}`,
    question: 'SendButton renders on each key. A colleague wants to take message out of the list. What do you say?',
    choices: [
      'Good idea: send reads the newest message at the moment of the click.',
      'Leave the list as it is. send needs message, and one cheap render per key is no problem.',
      'Good idea, if we also switch off the lint rule for this line.',
    ],
    answer: 1,
    why: 'Without message in the list, the button would post the text of an older render: the user types "hello" and an empty message is sent. The list is correct. You could even remove useCallback and memo here, because the button is so cheap.',
  },
  {
    id: 'performance-memo-default-array',
    entryId: 'usememo-recalculates',
    snippet: `function WordCloud({ words, hidden = [] }: { words: string[]; hidden?: string[] }) {
  const layout = useMemo(
    () => placeWords(words.filter((word) => !hidden.includes(word))),
    [words, hidden],
  );

  return <CloudPicture layout={layout} />;
}

// in the page; words is the same array on each render
<WordCloud words={words} />`,
    question: 'placeWords is slow, and it runs each time the page renders. Why?',
    choices: [
      'filter gives a new array, and useMemo compares that array.',
      'useMemo works only when the component itself is in memo.',
      'The default [] is a new array on each render. Put it in a constant outside the component.',
    ],
    answer: 2,
    why: 'The page does not pass hidden, so the default value is made again on each render and never equals the last one. The user feels a delay with every change on the page. With const NONE: string[] = [] outside and hidden = NONE, useMemo can keep its result.',
  },
  {
    id: 'performance-memo-works-as-planned',
    entryId: 'usememo-recalculates',
    snippet: `function Scoreboard({ players }: { players: Player[] }) {
  const [column, setColumn] = useState<Column>('name');
  const [note, setNote] = useState('');
  const sorted = useMemo(() => {
    console.log('sorting');
    return sortPlayers(players, column);
  }, [players, column]);

  return (
    <>
      <input aria-label="Note" value={note} onChange={(e) => setNote(e.target.value)} />
      <ScoreTable players={sorted} onSort={setColumn} />
    </>
  );
}`,
    question: '"sorting" appears each time the user chooses another column, and never while they type a note. What should change?',
    choices: [
      'Nothing. Another column needs another order, and typing already uses the kept result.',
      'Take column out of the list, so that it sorts only once.',
      'Put sortPlayers in useCallback, so that useMemo sees the same function.',
    ],
    answer: 0,
    why: 'This is fine. The calculation runs when its input really changed and is skipped when it did not. Without column in the list, the user would click on a column and the table would stay in the old order.',
  },
  {
    id: 'performance-memo-start-value',
    entryId: 'slow-although-memoised',
    snippet: `// Toolbar and Preview are wrapped in memo
function Editor({ savedText }: { savedText: string }) {
  const [doc, setDoc] = useState(parseDocument(savedText)); // parseDocument: 90 ms
  const [title, setTitle] = useState('');

  return (
    <>
      <input aria-label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
      <Toolbar onChange={setDoc} />
      <Preview doc={doc} />
    </>
  );
}`,
    question: 'Typing a title is slow, although Toolbar and Preview are skipped. Where does the time go?',
    choices: [
      'Into the comparison of the props of Toolbar and Preview.',
      'Into parseDocument: it is called on each render, and React uses only its first result. Write useState(() => parseDocument(savedText)).',
      'Into Toolbar: setDoc is a new function each time.',
    ],
    answer: 1,
    why: 'The argument of useState is ordinary code, so it runs before React can ignore it. Each letter appears about 90 ms late. If you pass a function, React calls it only to make the first value.',
  },
  {
    id: 'performance-memo-slow-click',
    entryId: 'slow-although-memoised',
    snippet: `const ExportButton = memo(function ExportButton({ rows }: { rows: Row[] }) {
  function handleClick() {
    const file = buildReport(rows); // 900 ms
    download(file);
  }

  return (
    <button type="button" onClick={handleClick}>
      Export
    </button>
  );
});`,
    question: 'After a click on Export the page freezes for a second. The Profiler shows renders of 1 ms. What helps?',
    choices: [
      'Put handleClick in useCallback.',
      'Put memo on the table that shows the rows as well.',
      'Change the click work itself: build the report in a web worker or in small parts.',
    ],
    answer: 2,
    why: 'The time is in the event handler and not in a render, and memo can only skip renders. While buildReport runs, the browser cannot react to clicks or keys. In a worker it takes as long as before, but the page stays usable.',
  },
  {
    id: 'performance-typing-state-in-hook',
    entryId: 'typing-renders-page',
    snippet: `function useField() {
  const [value, setValue] = useState('');
  const onChange = (e: ChangeEvent<HTMLInputElement>) => setValue(e.target.value);
  return { value, onChange };
}

function CheckoutPage({ address }: { address: Address }) {
  const coupon = useField();

  return (
    <main>
      <input aria-label="Coupon" {...coupon} />
      <DeliveryMap address={address} /> {/* 70 ms */}
    </main>
  );
}`,
    question: 'The state is in a hook of its own. Does DeliveryMap render while the user types a coupon?',
    choices: [
      'No, the state belongs to useField, so only the input renders.',
      'No, address did not change.',
      'Yes, the state belongs to CheckoutPage, which calls the hook. Move the input and useField into a CouponBox component.',
    ],
    answer: 2,
    why: 'A hook is not a component: its state lives in the component that calls it. So each key renders the page with the map, and the letters appear late. Equal props do not stop a render without memo. With CouponBox, only the box renders.',
  },
  {
    id: 'performance-typing-small-form',
    entryId: 'typing-renders-page',
    snippet: `function SignInForm({ onSignIn }: SignInFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const ready = email !== '' && password !== '';

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSignIn(email, password);
      }}
    >
      <TextField label="Email" value={email} onChange={setEmail} />
      <TextField label="Password" type="password" value={password} onChange={setPassword} />
      <button disabled={!ready}>Sign in</button>
    </form>
  );
}`,
    question: 'The Profiler says: the whole form renders on each key, in 0.4 ms. What would you change?',
    choices: [
      'Nothing. The form needs both values, and 0.4 ms is far too little to notice.',
      'Give each TextField its own state, so that the form does not render.',
      'Put memo on TextField and useCallback around both setters.',
    ],
    answer: 0,
    why: 'This is fine. The form uses both values for the button and for signing in, so the state is in the right place. The user cannot feel 0.4 ms. The setters are stable already, so useCallback would add only code.',
  },
  {
    id: 'performance-list-hidden-rows',
    entryId: 'huge-list-slow',
    snippet: `function StationList({ stations, query }: { stations: Station[]; query: string }) {
  // 8,000 stations
  return (
    <ul>
      {stations.map((station) => (
        <li key={station.id} hidden={!station.name.includes(query)}>
          <StationRow station={station} />
        </li>
      ))}
    </ul>
  );
}`,
    question: 'The user sees only 5 matches, but each key in the search box is slow. Why?',
    choices: [
      'hidden only hides: all 8,000 rows are still rendered and in the page. Filter first, and limit how many rows you show.',
      'includes is slow. Keep its result for each station with useMemo.',
      'The key must contain the query, so that React finds the matches faster.',
    ],
    answer: 0,
    why: 'React makes and compares all 8,000 rows on each key, and the browser keeps all of them. With filter before map, 5 matches are 5 rows. An empty search still matches everything, so show pages or a window as well.',
  },
  {
    id: 'performance-list-needless-window',
    entryId: 'huge-list-slow',
    snippet: `const ROW = 40;

function SettingsList({ settings }: { settings: Setting[] }) { // always 35 settings
  const [top, setTop] = useState(0);
  const first = Math.floor(top / ROW);

  return (
    <div className="scroll-box" onScroll={(e) => setTop(e.currentTarget.scrollTop)}>
      <ul style={{ paddingTop: first * ROW, height: settings.length * ROW, boxSizing: 'border-box' }}>
        {settings.slice(first, first + 12).map((setting) => (
          <SettingRow key={setting.id} setting={setting} />
        ))}
      </ul>
    </div>
  );
}`,
    question: 'Users say that "find in page" does not find the setting "Privacy". What is the best change?',
    choices: [
      'Put memo on SettingRow, so that the rows stay in the page.',
      'Take the window out and render all 35 rows.',
      'Use the index as the key, so that the browser can find the rows.',
    ],
    answer: 1,
    why: 'The browser can only find rows that are in the page, and here that is 12 of 35. A window is worth its price for thousands of rows. 35 simple rows are quick to render, so the user gets a working search and the code gets shorter.',
  },
];

export default drills;
