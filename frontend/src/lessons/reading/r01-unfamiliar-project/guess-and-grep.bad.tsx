// Lesson r01, Bad variant: the same Shop tree, read by guessing and grepping
// (docs/architecture/lessons-m8-spec.md section r01). The tour opens files in
// name order and stops at the first file whose text contains "cart". That is
// a test file and an unused old component too, so the first match is the
// wrong file for the Cart badge on screen. Typed TypeScript: no `any`.
import { useState } from '@lab/react';
import { SHOP_FILES } from './fixtures';
import { FileTree, FileViewer } from './tour-parts';

const FILES_IN_NAME_ORDER = [...SHOP_FILES].sort((a, b) =>
  a.path < b.path ? -1 : a.path > b.path ? 1 : 0,
);

// The Bad method in one line: the first file in name order that contains the
// word "cart", whatever that file is.
const CART_MATCHES = FILES_IN_NAME_ORDER.filter((file) => file.content.includes('cart'));
const FIRST_MATCH = CART_MATCHES[0] ?? null;
const OTHER_MATCHES = CART_MATCHES.slice(1);

function describeMatch(path: string): string {
  if (path.startsWith('src/archive/')) {
    return 'an unused old component: nothing imports it';
  }
  if (path.includes('.test.')) {
    return 'a test file: its "cart" is in a test name, not in the app';
  }
  return 'real app code, which the first match walked past';
}

function fileAt(path: string) {
  return SHOP_FILES.find((file) => file.path === path) ?? SHOP_FILES[0];
}

export function GuessAndGrep() {
  const [openedPath, setOpenedPath] = useState('package.json');
  const [guessedPath, setGuessedPath] = useState<string | null>(null);
  const [screenItem, setScreenItem] = useState('cart-badge');

  const openedFile = fileAt(openedPath);

  function guessAndGrep() {
    if (FIRST_MATCH === null) {
      return;
    }
    setOpenedPath(FIRST_MATCH.path);
    setGuessedPath(FIRST_MATCH.path);
  }

  return (
    <div>
      <h2>Shop project tour</h2>
      <p>
        The same project as the Good tour, but this one guesses: it opens files in
        name order and stops at the first match of the word &quot;cart&quot;.
      </p>

      <h3>Find the component for what is on screen</h3>
      <label>
        What is on screen
        <select value={screenItem} onChange={(event) => setScreenItem(event.target.value)}>
          <option value="cart-badge">Cart badge</option>
        </select>
      </label>{' '}
      <button type="button" onClick={guessAndGrep}>
        Find the file
      </button>
      <p>Looking for: {screenItem === 'cart-badge' ? 'Cart badge' : screenItem}</p>

      {guessedPath !== null && FIRST_MATCH !== null && (
        <section aria-label="What the search stopped at">
          <h4>Stopped at the first match of &quot;cart&quot;</h4>
          <p>
            The tour opened <code>{guessedPath}</code>, {describeMatch(guessedPath)}. It is
            not rendered anywhere in the app, so it is the wrong file for the Cart badge.
          </p>
          {OTHER_MATCHES.length > 0 && (
            <>
              <p>Other matches the search passed over:</p>
              <ul>
                {OTHER_MATCHES.map((file) => (
                  <li key={file.path}>
                    <code>{file.path}</code>: {describeMatch(file.path)}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      <FileTree files={SHOP_FILES} openedPath={openedPath} onOpen={setOpenedPath} />
      <FileViewer file={openedFile} />
    </div>
  );
}
