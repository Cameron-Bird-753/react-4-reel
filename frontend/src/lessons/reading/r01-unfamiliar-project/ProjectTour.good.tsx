// Lesson r01, Good variant: a project tour that reads the Shop project in the
// order its code runs (docs/architecture/lessons-m8-spec.md section r01).
// Start at package.json, follow the entry point, the top component, the
// routes and the screen's component, then follow the data. The "Cart badge"
// target shows the path that finds the component in the tree. The project
// files come from fixtures.ts as strings, never imported as code. Typed
// TypeScript: typed state, no `any`, and no assertion.
import { useState } from '@lab/react';
import { SHOP_FILES } from './fixtures';
import { FileTree, FileViewer } from './tour-parts';

const READING_ORDER = [
  'package.json: the scripts and dependencies say how the app starts and what it is built from.',
  'src/main.tsx: the entry point creates the React root and renders App.',
  'src/App.tsx: the top component; it renders the routes.',
  'src/routes.tsx: each route maps a URL path to the component for that screen.',
  "The screen's component: the one that returns the text and controls you can see.",
  'Its data: follow the values back to where they are loaded or owned, often a hook such as useProducts or useCart.',
];

// The answer for "Cart badge", in the order the reader follows it. The last
// line names the file the viewer opens: the one that defines the component.
const FOUND_PATH = [
  'index.html loads the entry point, src/main.tsx.',
  'src/main.tsx renders App from src/App.tsx.',
  'src/App.tsx renders ShopRoutes from src/routes.tsx.',
  'src/routes.tsx renders the header, and the header renders <CartBadge />.',
  'CartBadge is defined in src/cart/CartContext.tsx and reads the cart data with useCart.',
];

const BADGE_FILE = 'src/cart/CartContext.tsx';

function fileAt(path: string) {
  return SHOP_FILES.find((file) => file.path === path) ?? SHOP_FILES[0];
}

export function ProjectTour() {
  const [openedPath, setOpenedPath] = useState('package.json');
  const [screenItem, setScreenItem] = useState('cart-badge');
  const [foundPath, setFoundPath] = useState<string[] | null>(null);

  const openedFile = fileAt(openedPath);

  function findTheComponent() {
    if (screenItem !== 'cart-badge') {
      return;
    }
    setOpenedPath(BADGE_FILE);
    setFoundPath(FOUND_PATH);
  }

  return (
    <div>
      <h2>Shop project tour</h2>
      <p>
        Read the project in the order its code runs, then use the tree to check the
        component you can see.
      </p>

      <h3>Reading order</h3>
      <ol>
        {READING_ORDER.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>

      <h3>Find the component for what is on screen</h3>
      <label>
        What is on screen
        <select value={screenItem} onChange={(event) => setScreenItem(event.target.value)}>
          <option value="cart-badge">Cart badge</option>
        </select>
      </label>{' '}
      <button type="button" onClick={findTheComponent}>
        Find the file
      </button>

      {foundPath !== null && (
        <section aria-label="How it was found">
          <h4>How it was found</h4>
          <ol>
            {foundPath.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
      )}

      <FileTree files={SHOP_FILES} openedPath={openedPath} onOpen={setOpenedPath} />
      <FileViewer file={openedFile} />
    </div>
  );
}
