// The Shop project that lesson r01 reads (docs/architecture/
// lessons-m8-spec.md section r01): a small React project as file text. The
// files are data, never imported as code; the Good and Bad tours render the
// strings. The list includes the project files the section names and two
// files the Bad tour trips over: a test file and an unused old component.
// That is the point of the Bad variant: a search for a word matches text, not
// the component the app renders.

export type FixtureFile = {
  path: string;
  content: string;
};

export const SHOP_FILES: readonly FixtureFile[] = [
  {
    path: 'package.json',
    content: `{
  "name": "shop",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "test": "vitest run"
  },
  "dependencies": {
    "react": "19.3.1",
    "react-dom": "19.3.1",
    "react-router-dom": "7.1.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "6.3.0",
    "typescript": "6.0.3",
    "vite": "8.3.8",
    "vitest": "5.1.1"
  }
}
`,
  },
  {
    path: 'index.html',
    content: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Shop</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
  },
  {
    path: 'tsconfig.json',
    content: `{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noEmit": true
  },
  "include": ["src"]
}
`,
  },
  {
    path: 'src/main.tsx',
    content: `import { createRoot } from 'react-dom/client';
import { App } from './App';

const container = document.getElementById('root');
if (container === null) {
  throw new Error('The page has no root element');
}

createRoot(container).render(<App />);
`,
  },
  {
    path: 'src/App.tsx',
    content: `import { ShopRoutes } from './routes';

export function App() {
  return <ShopRoutes />;
}
`,
  },
  {
    path: 'src/routes.tsx',
    content: `import { Route, Routes } from 'react-router-dom';
import { CartBadge, CartPage, CartProvider } from './cart/CartContext';
import { ProductList } from './products/ProductList';

export function ShopRoutes() {
  return (
    <CartProvider>
      <header>
        <h1>Shop</h1>
        <CartBadge />
      </header>
      <Routes>
        <Route path="/" element={<ProductList />} />
        <Route path="/cart" element={<CartPage />} />
      </Routes>
    </CartProvider>
  );
}
`,
  },
  {
    path: 'src/cart/CartContext.tsx',
    content: `import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

type CartItem = { id: string; name: string; price: number };
type Cart = { items: CartItem[]; add: (item: CartItem) => void };

const CartContext = createContext<Cart | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  function add(item: CartItem) {
    setItems((current) => [...current, item]);
  }

  return <CartContext.Provider value={{ items, add }}>{children}</CartContext.Provider>;
}

export function useCart(): Cart {
  const cart = useContext(CartContext);
  if (cart === null) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return cart;
}

export function CartBadge() {
  const { items } = useCart();
  return <a href="/cart">Cart: {items.length}</a>;
}

export function CartPage() {
  const { items } = useCart();
  return (
    <section>
      <h2>Your cart</h2>
      {items.length === 0 ? (
        <p>Nothing here yet.</p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.id}>{item.name}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
`,
  },
  {
    path: 'src/products/ProductList.tsx',
    content: `import { useCart } from '../cart/CartContext';
import { useProducts } from './useProducts';

export function ProductList() {
  const products = useProducts();
  const { add } = useCart();

  return (
    <section>
      <h2>Products</h2>
      <ul>
        {products.map((product) => (
          <li key={product.id}>
            <span>{product.name}</span> <span>{product.price.toFixed(2)}</span>
            <button type="button" onClick={() => add(product)}>
              Add
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
`,
  },
  {
    path: 'src/products/useProducts.ts',
    content: `import { useEffect, useState } from 'react';

export type Product = { id: string; name: string; price: number };

export function useProducts(): Product[] {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    let ignore = false;

    fetch('/api/products')
      .then((response) => response.json() as Promise<Product[]>)
      .then((data) => {
        if (!ignore) {
          setProducts(data);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  return products;
}
`,
  },
  {
    path: 'src/cart/CartContext.test.tsx',
    content: `import { render, screen } from '@testing-library/react';
import { CartBadge, CartProvider } from './CartContext';

it('shows the number of items in the cart', () => {
  render(
    <CartProvider>
      <CartBadge />
    </CartProvider>,
  );
  expect(screen.getByText('Cart: 0')).toBeTruthy();
});
`,
  },
  {
    path: 'src/archive/OldCartWidget.tsx',
    content: `// An old cart widget from before the rewrite. Nothing imports this file now.
import { useState } from 'react';

export function OldCartWidget() {
  const [count, setCount] = useState(0);

  return (
    <div className="old-cart">
      <p>Items in your cart: {count}</p>
      <button type="button" onClick={() => setCount((value) => value + 1)}>
        Add one
      </button>
    </div>
  );
}
`,
  },
];
