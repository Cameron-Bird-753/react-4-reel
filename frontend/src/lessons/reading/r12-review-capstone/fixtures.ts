// The Shop + Chat code base that lesson r12 reviews (docs/architecture/
// lessons-m11-spec.md section r12): a small multi-file React app as file text.
// The files are data, never imported as code; the Good and Bad viewers render
// the strings. `REVIEWED_FILES` is the code base after the review was applied,
// `SEEDED_FILES` is the same code base with the ten seeded issues. The review
// findings name the file and a line snippet, so the viewer can mark the line
// that matters without a parser.
//
// The ten seeded issues, in the order the section lists them:
//   1. ownership: a second copy of the cart count (state/two-places-different-values)
//   2. effect cleanup: an interval with no cleanup (effects/clock-runs-faster)
//   3. async order: a response that may overwrite a newer one (async/old-results-appear)
//   4. index keys: the list position used as identity (lists/typed-text-jumps-row)
//   5. div buttons: plus and minus clicks on divs (a11y/cant-reach-with-tab)
//   6. context value object: a new value each render (context/everything-rerenders-when-typing)
//   7. as cast: untyped data asserted to be a Product (typescript/ts-happy-app-crashes)
//   8. dangerouslySetInnerHTML: a message body rendered as HTML (security/script-runs-from-user-text)
//   9. missing error boundary: the chat rendered without its boundary (errors/whole-page-blank)
//  10. derived state in an effect: a total copied into state (state/derived-value-out-of-sync)

import type { EntryCategory } from '../../../fieldguide/entries';

export type FixtureFile = {
  path: string;
  content: string;
};

const PACKAGE_FILE: FixtureFile = {
  path: 'package.json',
  content: `{
  "name": "shop-chat",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "test": "vitest run"
  },
  "dependencies": {
    "react": "19.3.1",
    "react-dom": "19.3.1"
  },
  "devDependencies": {
    "@types/react": "19.3.0",
    "@types/react-dom": "19.3.0",
    "typescript": "6.0.3",
    "vite": "8.3.8",
    "vitest": "5.1.1"
  }
}
`,
};

const MAIN_FILE: FixtureFile = {
  path: 'src/main.tsx',
  content: `import { createRoot } from 'react-dom/client';
import { App } from './App';

const container = document.getElementById('root');
if (container === null) {
  throw new Error('The page has no root element');
}

createRoot(container).render(<App />);
`,
};

const REVIEWED_APP_FILE: FixtureFile = {
  path: 'src/App.tsx',
  content: `import { useState } from 'react';
import { CartProvider } from './shop/CartProvider';
import { ShopPage } from './shop/ShopPage';
import { ChatProvider } from './chat/ChatProvider';
import { ChatRoom } from './chat/ChatRoom';
import { WidgetBoundary } from './widgets/WidgetBoundary';

export function App() {
  const [view, setView] = useState<'shop' | 'chat'>('shop');

  return (
    <CartProvider>
      <ChatProvider>
        <header>
          <h1>Shop and chat</h1>
          <button type="button" onClick={() => setView('shop')}>
            Shop
          </button>
          <button type="button" onClick={() => setView('chat')}>
            Chat
          </button>
        </header>
        {view === 'shop' ? (
          <ShopPage />
        ) : (
          <WidgetBoundary
            fallback={<p>The chat is unavailable. The rest of the page still works.</p>}
          >
            <ChatRoom />
          </WidgetBoundary>
        )}
      </ChatProvider>
    </CartProvider>
  );
}
`,
};

const SEEDED_APP_FILE: FixtureFile = {
  path: 'src/App.tsx',
  content: `import { useState } from 'react';
import { CartProvider } from './shop/CartProvider';
import { ShopPage } from './shop/ShopPage';
import { ChatProvider } from './chat/ChatProvider';
import { ChatRoom } from './chat/ChatRoom';

export function App() {
  const [view, setView] = useState<'shop' | 'chat'>('shop');

  return (
    <CartProvider>
      <ChatProvider>
        <header>
          <h1>Shop and chat</h1>
          <button type="button" onClick={() => setView('shop')}>
            Shop
          </button>
          <button type="button" onClick={() => setView('chat')}>
            Chat
          </button>
        </header>
        {view === 'shop' ? <ShopPage /> : <ChatRoom />}
      </ChatProvider>
    </CartProvider>
  );
}
`,
};

const CART_PROVIDER_FILE: FixtureFile = {
  path: 'src/shop/CartProvider.tsx',
  content: `import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

export type CartItem = { id: string; name: string; price: number };
type CartValue = { items: CartItem[]; add: (item: CartItem) => void };

const CartContext = createContext<CartValue | null>(null);

export function useCart(): CartValue {
  const value = useContext(CartContext);
  if (value === null) {
    throw new Error('CartProvider is missing its parent');
  }
  return value;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const add = useCallback((item: CartItem) => {
    setItems((current) => [...current, item]);
  }, []);

  const value = useMemo(() => ({ items, add }), [items, add]);
  return <CartContext value={value}>{children}</CartContext>;
}
`,
};

const REVIEWED_SHOP_PAGE_FILE: FixtureFile = {
  path: 'src/shop/ShopPage.tsx',
  content: `import { useCart } from './CartProvider';
import { CartSummary } from './CartSummary';
import { ProductList } from './ProductList';
import { SearchBox } from './SearchBox';

export function ShopPage() {
  const { items } = useCart();

  return (
    <main>
      <h2>Shop</h2>
      <SearchBox />
      <ProductList />
      <p>Cart: {items.length} items</p>
      <CartSummary />
    </main>
  );
}
`,
};

const SEEDED_SHOP_PAGE_FILE: FixtureFile = {
  path: 'src/shop/ShopPage.tsx',
  content: `import { useState } from 'react';
import { CartSummary } from './CartSummary';
import { ProductList } from './ProductList';
import { SearchBox } from './SearchBox';

export function ShopPage() {
  const [count, setCount] = useState(0);

  return (
    <main>
      <h2>Shop</h2>
      <SearchBox />
      <ProductList />
      <p>Cart: {count} items</p>
      <button type="button" onClick={() => setCount((value) => value + 1)}>
        Count one more
      </button>
      <CartSummary />
    </main>
  );
}
`,
};

const PRODUCT_LIST_FILE: FixtureFile = {
  path: 'src/shop/ProductList.tsx',
  content: `import { useCart } from './CartProvider';
import { QuantityStepper } from './QuantityStepper';

const PRODUCTS = [
  { id: 'ink', name: 'Ink bottle', price: 3 },
  { id: 'quill', name: 'Quill', price: 2 },
];

export function ProductList() {
  const { add } = useCart();

  return (
    <ul>
      {PRODUCTS.map((product) => (
        <li key={product.id}>
          {product.name} - {product.price.toFixed(2)}
          <QuantityStepper
            onAdd={(quantity) => {
              for (let added = 0; added < quantity; added += 1) {
                add(product);
              }
            }}
          />
        </li>
      ))}
    </ul>
  );
}
`,
};

const REVIEWED_SEARCH_BOX_FILE: FixtureFile = {
  path: 'src/shop/SearchBox.tsx',
  content: `import { useEffect, useState } from 'react';

export type SearchResult = { id: string; name: string };

function toSearchResults(value: unknown): SearchResult[] {
  if (
    !Array.isArray(value) ||
    !value.every((item) => typeof item?.id === 'string' && typeof item?.name === 'string')
  ) {
    throw new Error('The search response has the wrong shape');
  }
  return value;
}

export function SearchBox() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [failedQuery, setFailedQuery] = useState('');

  useEffect(() => {
    let ignore = false;
    if (query.trim() === '') {
      return;
    }
    fetch('/api/search?q=' + encodeURIComponent(query))
      .then((response) => {
        if (!response.ok) {
          throw new Error('The search failed');
        }
        return response.json();
      })
      .then((data: unknown) => {
        const found = toSearchResults(data);
        if (!ignore) {
          setResults(found);
          setFailedQuery('');
        }
      })
      .catch(() => {
        if (!ignore) {
          setResults([]);
          setFailedQuery(query);
        }
      });
    return () => {
      ignore = true;
    };
  }, [query]);

  const shown = query.trim() === '' ? [] : results;
  const failed = query.trim() !== '' && failedQuery === query;

  return (
    <section>
      <label>
        Search products
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.currentTarget.value);
            setFailedQuery('');
          }}
        />
      </label>
      {failed && <p role="alert">The search failed. Please try again.</p>}
      <ul>
        {shown.map((result) => (
          <li key={result.id}>{result.name}</li>
        ))}
      </ul>
    </section>
  );
}
`,
};

const SEEDED_SEARCH_BOX_FILE: FixtureFile = {
  path: 'src/shop/SearchBox.tsx',
  content: `import { useEffect, useState } from 'react';

export type SearchResult = { id: string; name: string };

function toSearchResults(value: unknown): SearchResult[] {
  if (
    !Array.isArray(value) ||
    !value.every((item) => typeof item?.id === 'string' && typeof item?.name === 'string')
  ) {
    throw new Error('The search response has the wrong shape');
  }
  return value;
}

export function SearchBox() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [failedQuery, setFailedQuery] = useState('');

  useEffect(() => {
    if (query.trim() === '') {
      return;
    }
    fetch('/api/search?q=' + encodeURIComponent(query))
      .then((response) => {
        if (!response.ok) {
          throw new Error('The search failed');
        }
        return response.json();
      })
      .then((data: unknown) => setResults(toSearchResults(data)))
      .catch(() => {
        setResults([]);
        setFailedQuery(query);
      });
  }, [query]);

  const shown = query.trim() === '' ? [] : results;
  const failed = query.trim() !== '' && failedQuery === query;

  return (
    <section>
      <label>
        Search products
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.currentTarget.value);
            setFailedQuery('');
          }}
        />
      </label>
      {failed && <p role="alert">The search failed. Please try again.</p>}
      <ul>
        {shown.map((result) => (
          <li key={result.id}>{result.name}</li>
        ))}
      </ul>
    </section>
  );
}
`,
};

const REVIEWED_CART_SUMMARY_FILE: FixtureFile = {
  path: 'src/shop/CartSummary.tsx',
  content: `import { useCart } from './CartProvider';

export function CartSummary() {
  const { items } = useCart();
  const total = items.reduce((sum, item) => sum + item.price, 0);

  return <p>Total: {total.toFixed(2)}</p>;
}
`,
};

const SEEDED_CART_SUMMARY_FILE: FixtureFile = {
  path: 'src/shop/CartSummary.tsx',
  content: `import { useEffect, useState } from 'react';
import { useCart } from './CartProvider';

export function CartSummary() {
  const { items } = useCart();
  const [total, setTotal] = useState(0);

  useEffect(() => {
    setTotal(items.reduce((sum, item) => sum + item.price, 0));
  }, [items]);

  return <p>Total: {total.toFixed(2)}</p>;
}
`,
};

const REVIEWED_STEPPER_FILE: FixtureFile = {
  path: 'src/shop/QuantityStepper.tsx',
  content: `import { useState } from 'react';

export function QuantityStepper({ onAdd }: { onAdd: (quantity: number) => void }) {
  const [count, setCount] = useState(1);

  return (
    <span>
      <button
        type="button"
        aria-label="Decrease quantity"
        onClick={() => setCount((value) => Math.max(1, value - 1))}
      >
        -
      </button>
      {count}
      <button
        type="button"
        aria-label="Increase quantity"
        onClick={() => setCount((value) => value + 1)}
      >
        +
      </button>
      <button type="button" onClick={() => onAdd(count)}>
        Add to cart
      </button>
    </span>
  );
}
`,
};

const SEEDED_STEPPER_FILE: FixtureFile = {
  path: 'src/shop/QuantityStepper.tsx',
  content: `import { useState } from 'react';

export function QuantityStepper({ onAdd }: { onAdd: (quantity: number) => void }) {
  const [count, setCount] = useState(1);

  return (
    <span>
      <div onClick={() => setCount((value) => Math.max(1, value - 1))}>-</div>
      {count}
      <div onClick={() => setCount((value) => value + 1)}>+</div>
      <button type="button" onClick={() => onAdd(count)}>
        Add to cart
      </button>
    </span>
  );
}
`,
};

const REVIEWED_PRODUCT_FILE: FixtureFile = {
  path: 'src/shop/product.ts',
  content: `export type Product = { id: string; name: string; price: number };

function isProduct(value: unknown): value is Product {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === 'string' &&
    typeof record.name === 'string' &&
    typeof record.price === 'number'
  );
}

export async function loadProduct(path: string): Promise<Product> {
  const response = await fetch(path);
  const data: unknown = await response.json();
  if (!isProduct(data)) {
    throw new Error('The product response has the wrong shape');
  }
  return data;
}
`,
};

const SEEDED_PRODUCT_FILE: FixtureFile = {
  path: 'src/shop/product.ts',
  content: `export type Product = { id: string; name: string; price: number };

export async function loadProduct(path: string): Promise<Product> {
  const response = await fetch(path);
  const data: unknown = await response.json();
  return data as Product;
}
`,
};

const REVIEWED_CHAT_PROVIDER_FILE: FixtureFile = {
  path: 'src/chat/ChatProvider.tsx',
  content: `import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

export type ChatMessage = { id: string; body: string };
type ChatValue = { messages: ChatMessage[]; send: (body: string) => void };

const ChatContext = createContext<ChatValue | null>(null);

export function useChat(): ChatValue {
  const value = useContext(ChatContext);
  if (value === null) {
    throw new Error('ChatProvider is missing its parent');
  }
  return value;
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const send = useCallback((body: string) => {
    setMessages((current) => [...current, { id: String(current.length + 1), body }]);
  }, []);

  const value = useMemo(() => ({ messages, send }), [messages, send]);
  return <ChatContext value={value}>{children}</ChatContext>;
}
`,
};

const SEEDED_CHAT_PROVIDER_FILE: FixtureFile = {
  path: 'src/chat/ChatProvider.tsx',
  content: `import { createContext, useCallback, useContext, useState } from 'react';
import type { ReactNode } from 'react';

export type ChatMessage = { id: string; body: string };
type ChatValue = { messages: ChatMessage[]; send: (body: string) => void };

const ChatContext = createContext<ChatValue | null>(null);

export function useChat(): ChatValue {
  const value = useContext(ChatContext);
  if (value === null) {
    throw new Error('ChatProvider is missing its parent');
  }
  return value;
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const send = useCallback((body: string) => {
    setMessages((current) => [...current, { id: String(current.length + 1), body }]);
  }, []);

  const value = { messages, send };
  return <ChatContext value={value}>{children}</ChatContext>;
}
`,
};

const CHAT_ROOM_FILE: FixtureFile = {
  path: 'src/chat/ChatRoom.tsx',
  content: `import { useEffect, useState } from 'react';
import { useChat } from './ChatProvider';
import { LiveTicker } from './LiveTicker';
import { MessageList } from './MessageList';

export function ChatRoom() {
  const { messages, send } = useChat();
  const [draft, setDraft] = useState('');

  useEffect(() => {
    document.title = 'Chat';
    return () => {
      document.title = 'Shop and chat';
    };
  }, []);

  return (
    <section>
      <h2>Chat room</h2>
      <LiveTicker />
      <MessageList messages={messages} />
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (draft.trim() === '') {
            return;
          }
          send(draft.trim());
          setDraft('');
        }}
      >
        <label>
          New message
          <input
            value={draft}
            onChange={(event) => setDraft(event.currentTarget.value)}
          />
        </label>
        <button type="submit">Send</button>
      </form>
    </section>
  );
}
`,
};

const REVIEWED_MESSAGE_LIST_FILE: FixtureFile = {
  path: 'src/chat/MessageList.tsx',
  content: `import type { ChatMessage } from './ChatProvider';
import { MessageBody } from './MessageBody';

export function MessageList({ messages }: { messages: ChatMessage[] }) {
  return (
    <ol>
      {messages.map((message) => (
        <li key={message.id}>
          <MessageBody message={message} />
        </li>
      ))}
    </ol>
  );
}
`,
};

const SEEDED_MESSAGE_LIST_FILE: FixtureFile = {
  path: 'src/chat/MessageList.tsx',
  content: `import type { ChatMessage } from './ChatProvider';
import { MessageBody } from './MessageBody';

export function MessageList({ messages }: { messages: ChatMessage[] }) {
  return (
    <ol>
      {messages.map((message, index) => (
        <li key={index}>
          <MessageBody message={message} />
        </li>
      ))}
    </ol>
  );
}
`,
};

const REVIEWED_MESSAGE_BODY_FILE: FixtureFile = {
  path: 'src/chat/MessageBody.tsx',
  content: `import type { ChatMessage } from './ChatProvider';

export function MessageBody({ message }: { message: ChatMessage }) {
  return <p>{message.body}</p>;
}
`,
};

const SEEDED_MESSAGE_BODY_FILE: FixtureFile = {
  path: 'src/chat/MessageBody.tsx',
  content: `import type { ChatMessage } from './ChatProvider';

export function MessageBody({ message }: { message: ChatMessage }) {
  return <p dangerouslySetInnerHTML={{ __html: message.body }} />;
}
`,
};

const REVIEWED_TICKER_FILE: FixtureFile = {
  path: 'src/chat/LiveTicker.tsx',
  content: `import { useEffect, useState } from 'react';

export function LiveTicker() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTick((value) => value + 1), 1000);
    return () => {
      clearInterval(timer);
    };
  }, []);

  return <p>Live for {tick} seconds</p>;
}
`,
};

const SEEDED_TICKER_FILE: FixtureFile = {
  path: 'src/chat/LiveTicker.tsx',
  content: `import { useEffect, useState } from 'react';

export function LiveTicker() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTick((value) => value + 1), 1000);
  }, []);

  return <p>Live for {tick} seconds</p>;
}
`,
};

const BOUNDARY_FILE: FixtureFile = {
  path: 'src/widgets/WidgetBoundary.tsx',
  content: `import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

type BoundaryProps = { children: ReactNode; fallback: ReactNode };
type BoundaryState = { failed: boolean };

export class WidgetBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { failed: false };

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Widget failed', error, info.componentStack);
  }

  render() {
    if (this.state.failed) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
`,
};

export const REVIEWED_FILES: readonly FixtureFile[] = [
  PACKAGE_FILE,
  MAIN_FILE,
  REVIEWED_APP_FILE,
  CART_PROVIDER_FILE,
  REVIEWED_SHOP_PAGE_FILE,
  PRODUCT_LIST_FILE,
  REVIEWED_SEARCH_BOX_FILE,
  REVIEWED_CART_SUMMARY_FILE,
  REVIEWED_STEPPER_FILE,
  REVIEWED_PRODUCT_FILE,
  REVIEWED_CHAT_PROVIDER_FILE,
  CHAT_ROOM_FILE,
  REVIEWED_MESSAGE_LIST_FILE,
  REVIEWED_MESSAGE_BODY_FILE,
  REVIEWED_TICKER_FILE,
  BOUNDARY_FILE,
];

export const SEEDED_FILES: readonly FixtureFile[] = [
  PACKAGE_FILE,
  MAIN_FILE,
  SEEDED_APP_FILE,
  CART_PROVIDER_FILE,
  SEEDED_SHOP_PAGE_FILE,
  PRODUCT_LIST_FILE,
  SEEDED_SEARCH_BOX_FILE,
  SEEDED_CART_SUMMARY_FILE,
  SEEDED_STEPPER_FILE,
  SEEDED_PRODUCT_FILE,
  SEEDED_CHAT_PROVIDER_FILE,
  CHAT_ROOM_FILE,
  SEEDED_MESSAGE_LIST_FILE,
  SEEDED_MESSAGE_BODY_FILE,
  SEEDED_TICKER_FILE,
  BOUNDARY_FILE,
];

export type ReviewFinding = {
  id: string;
  title: string;
  file: string;
  // The one line the viewer marks when the finding is revealed.
  snippet: string;
  category: EntryCategory;
  // The Field Guide entry that explains the symptom and the fix.
  entryId: string;
  symptom: string;
  cause: string;
  fix: string;
};

export const REVIEW_FINDINGS: readonly ReviewFinding[] = [
  {
    id: 'ownership-count',
    title: 'A second owner for the cart count',
    file: 'src/shop/ShopPage.tsx',
    snippet: 'const [count, setCount] = useState(0);',
    category: 'state',
    entryId: 'two-places-different-values',
    symptom:
      'The page shows "Cart: 0 items" while the summary total follows the items, so the two numbers disagree after an add.',
    cause:
      'The cart items are owned by CartProvider, but ShopPage keeps a second copy of the count in its own state and never updates it from the items. Two owners, one value.',
    fix:
      'Read the count from useCart().items.length (or from a value the provider derives); keep one owner for cart data.',
  },
  {
    id: 'interval-no-cleanup',
    title: 'An interval that is never cleared',
    file: 'src/chat/LiveTicker.tsx',
    snippet: 'const timer = setInterval(() => setTick((value) => value + 1), 1000);',
    category: 'effects',
    entryId: 'clock-runs-faster',
    symptom:
      'Nothing shows on screen: each new chat starts again from 0, while the timers of the earlier visits keep running. Under StrictMode, in development, the two timers would make the counter climb by two a second.',
    cause:
      'The effect starts an interval but returns no cleanup, so every mount adds another timer and unmount leaves it running.',
    fix:
      'Return a cleanup that calls clearInterval(timer); the component that started the timer owns stopping it.',
  },
  {
    id: 'stale-search-response',
    title: 'A slow search response overwrites a newer one',
    file: 'src/shop/SearchBox.tsx',
    snippet: '.then((data: unknown) => setResults(toSearchResults(data)))',
    category: 'async',
    entryId: 'old-results-appear',
    symptom:
      'Type "ink" then "quill": the results sometimes jump back to the ink matches after the quill query has already been sent. When the older request fails late, it even empties the list, and no message says why.',
    cause:
      'Each keystroke starts a request with no ignore flag. Responses arrive in whatever order the network gives them, so an older response can write its results, or its empty list, last.',
    fix:
      'In the effect, set an ignore flag before the request, check it before setResults (after an answer and after a failure), and set it in the cleanup so only the newest query may write.',
  },
  {
    id: 'index-keys',
    title: 'The list position used as a key',
    file: 'src/chat/MessageList.tsx',
    snippet: '<li key={index}>',
    category: 'lists',
    entryId: 'typed-text-jumps-row',
    symptom:
      'Nothing is wrong on screen today, because messages are only added at the end and a row keeps no state. Once messages can be deleted, reordered or inserted at the top, any state or focus inside a row would move to a different message.',
    cause:
      'key={index} ties a row to its position, not to the message. When the order changes, React reuses the row, with whatever state it holds, for a different message.',
    fix:
      'Use the message id as the key (key={message.id}); identity is the message, not its place in the list.',
  },
  {
    id: 'div-button',
    title:
      'Divs used as the plus and minus buttons',
    file: 'src/shop/QuantityStepper.tsx',
    snippet:
      '<div onClick',
    category: 'a11y',
    entryId: 'cant-reach-with-tab',
    symptom:
      'A keyboard user cannot Tab to the plus or minus control, so there is no way to change the quantity without a mouse.',
    cause:
      'A div has no button role, is not focusable and has no keyboard activation.',
    fix:
      'Use <button type="button"> for both controls; semantic HTML supplies focus, role and keyboard behaviour.',
  },
  {
    id: 'new-context-value',
    title: 'A new context value object on every render',
    file: 'src/chat/ChatProvider.tsx',
    snippet: 'const value = { messages, send };',
    category: 'context',
    entryId: 'everything-rerenders-when-typing',
    symptom:
      'Nothing is visibly slow today: the provider renders only when the messages change or when App renders. The day it renders for another reason, every consumer of the chat context renders with it.',
    cause:
      'The provider builds a new value object during render. React compares a context value by identity, so a new object tells every consumer that the value changed, even when messages and send did not.',
    fix:
      'Keep the value stable with useMemo (and the callbacks with useCallback), or split the context so a consumer reads only what changes.',
  },
  {
    id: 'as-cast',
    title: 'Untyped response asserted to be a Product',
    file: 'src/shop/product.ts',
    snippet: 'return data as Product;',
    category: 'typescript',
    entryId: 'ts-happy-app-crashes',
    symptom:
      'A response with a missing field passes the type check, and the code that called loadProduct fails later, where the field is used. (No screen in this small code base calls it yet.)',
    cause:
      'data is unknown. The as Product assertion tells the checker to believe a shape that was never checked, so a wrong response passes the type check and breaks at runtime.',
    fix:
      'Validate the data at the boundary (a type guard or a parser) and throw a clear error when the shape is wrong; do not assert the shape.',
  },
  {
    id: 'raw-html-message',
    title: 'A message body rendered as HTML',
    file: 'src/chat/MessageBody.tsx',
    snippet: 'dangerouslySetInnerHTML={{ __html: message.body }}',
    category: 'security',
    entryId: 'script-runs-from-user-text',
    symptom:
      'A message that contains HTML changes the page instead of showing the text; markup such as an image with an onerror attribute runs script.',
    cause:
      'dangerouslySetInnerHTML writes user text into the DOM as markup. React does not sanitise it, so any HTML or script in the message is trusted.',
    fix:
      'Render the message as text ({message.body}). If HTML is genuinely required, sanitise it with a reviewed library and document why.',
  },
  {
    id: 'no-error-boundary',
    title: 'The chat rendered without an error boundary',
    file: 'src/App.tsx',
    snippet: '<ChatRoom />',
    category: 'errors',
    entryId: 'whole-page-blank',
    symptom:
      'One chat error during render blanks the whole app, including the shop, and the console shows an uncaught render error.',
    cause:
      'ChatRoom is rendered directly. An error thrown during render travels up to the root with no boundary in between, so React unmounts the whole tree.',
    fix:
      'Wrap the chat in the error boundary the code base already has (<WidgetBoundary fallback=...>) so the failure stays inside the chat area.',
  },
  {
    id: 'derived-total-in-effect',
    title: 'The cart total copied into state in an effect',
    file: 'src/shop/CartSummary.tsx',
    snippet: 'setTotal(items.reduce((sum, item) => sum + item.price, 0));',
    category: 'state',
    entryId: 'derived-value-out-of-sync',
    symptom:
      'After the cart changes, React first renders and commits the previous total, then renders again with the new one.',
    cause:
      'The total is derived from items, but it is stored in state and synchronised by an effect. The first render after a cart change still has the old total.',
    fix:
      'Calculate the total during render from items (or derive it in the provider); do not copy derived data into state and sync it with an effect.',
  },
];
