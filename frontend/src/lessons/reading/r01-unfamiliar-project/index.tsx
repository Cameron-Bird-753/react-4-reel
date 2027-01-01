// Lesson r01: Reading an unfamiliar React project (docs/architecture/
// curriculum.md, Reading & Reviewing track; docs/architecture/
// lessons-m8-spec.md section r01). The demos live beside this file; the lesson
// text follows docs/architecture/lesson-spec.md sections 2, 5, 6, 10 and 11.
// The Shop project is fixture text in fixtures.ts, and the reading order is
// the order the code runs: package.json, entry point, App, routes, the screen
// component, its data.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { r01Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        You walk into a town you have never visited. You do not knock on every door: you
        find the station, read the map, follow one street to the square, and only then
        look for the shop you want. Reading a React project works the same way.
      </p>
      <p>
        The station is the file the browser loads first. From there you follow what each
        file renders until you reach the component that puts the words on the screen.
        Only then do you read that component in detail and ask where its data comes
        from.
      </p>
      <p>
        This lesson gives you a small Shop project as a map. The Good tour walks the map
        in that order and shows every step; when you choose &quot;Cart badge&quot;, it
        opens the file that really draws the badge. The Bad tour skips the map and
        searches for the word &quot;cart&quot;. It stops at the first match, an old
        widget that nobody uses any more (a test file matches too), and shows you a file
        that cannot be the one on screen.
      </p>
      <p>
        A search is still useful later, but it answers &quot;where does this word
        appear?&quot;, not &quot;which file draws this?&quot;. Read the tree first; then
        use search to confirm what you found.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        A project&apos;s shape comes from its files, not from a React API.{' '}
        <Term id="package-json">package.json</Term> lists the{' '}
        <Term id="dependency">dependencies</Term> and the scripts that start, build and
        test the app. The <Term id="entry-point">entry point</Term> named by{' '}
        <code>index.html</code> creates the React root and renders the top component.{' '}
        <Term id="tsconfig">tsconfig.json</Term> tells the TypeScript checker how to read
        the project: strictness, JSX and which files to include.
      </p>
      <p>
        Below the top component, a <Term id="route">route</Term> maps a URL path to the
        component for that screen. The screen&apos;s component returns the visible text
        and controls; its data arrives through props, context or a hook such as{' '}
        <code>useProducts</code>. Reading in that order answers &quot;why is this on
        screen?&quot; before &quot;why does this component look like this?&quot;.
      </p>
      <h3>Checklist: questions to ask at each step</h3>
      <ul>
        <li>Which file does <code>index.html</code> load, and what does that entry render?</li>
        <li>What does the top component render next, and which of those pieces owns the screen?</li>
        <li>Which route matches the URL, and which component does it choose?</li>
        <li>Which component returns the text and controls the learner can see?</li>
        <li>Where does that component&apos;s data come from, and who owns it?</li>
        <li>Is the file you found imported by anything, or is it a test or dead code?</li>
      </ul>
      <p>
        The Good tour asks these questions in order and shows the path for the Cart
        badge. The Bad tour starts from a word instead: it sorts the files by name and
        opens the first one whose text contains &quot;cart&quot;, so a test file or an
        unused component can win. A match proves the word is in the file; it does not
        prove the file is rendered.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: guess and grep</h3>
      <p>
        Select the Bad variant, keep &quot;Cart badge&quot; chosen and click &quot;Find
        the file&quot;. The tour opens{' '}
        <code>src/archive/OldCartWidget.tsx</code> and the viewer shows an old widget
        with its own <code>count</code> state. The line above it says &quot;Stopped at
        the first match of &quot;cart&quot;&quot;, and the other matches list{' '}
        <code>src/cart/CartContext.test.tsx</code> (a test file) before the real{' '}
        <code>src/cart/CartContext.tsx</code>.
      </p>
      <p>
        Why: the tour opens files in name order. <code>src/App.tsx</code> comes first but
        does not contain the word; <code>src/archive/OldCartWidget.tsx</code> does, so
        the search stops there. Nothing checks whether any other file imports it. A test
        file matched the same word for the same reason: the search reads text, not the
        tree of components that React renders.
      </p>
      <p>
        The Good tour fixes it by following the tree: <code>index.html</code> to{' '}
        <code>src/main.tsx</code>, <code>src/main.tsx</code> to <code>src/App.tsx</code>,{' '}
        <code>src/App.tsx</code> to <code>src/routes.tsx</code>, and the header in{' '}
        <code>src/routes.tsx</code> to <code>CartBadge</code> in{' '}
        <code>src/cart/CartContext.tsx</code>. Each step is shown, so the answer can be
        checked instead of guessed.
      </p>
    </div>
  );
}

export const r01Lesson: Lesson = {
  id: 'r01',
  track: 'reading',
  lab: 'shop',
  title: 'Reading an unfamiliar React project',
  plainGoal:
    'Read a small Shop project from package.json to the component on screen, then find the component for the Cart badge without guessing.',
  variants: r01Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'React DevTools picker',
      steps: [
        'This demo shows the Shop files as text, so there is no badge to click here. In a running project, open React DevTools, select the Components tab and click the picker, then click the badge on screen.',
        'The tree selects the component closest to the element you clicked. For the badge that is Link, a library component; read the names above it.',
        'The first component of your own above Link is CartBadge: open the file that defines it, src/cart/CartContext.tsx. ShopRoutes, higher up, is the one that places it.',
      ],
    },
    {
      tool: 'React DevTools "rendered by"',
      steps: [
        'In a running project, select the component in the Components tree and read the "rendered by" list in the side panel, below the props and hooks.',
        'Walk up the list until a component name matches a file you have already opened while reading the project.',
        'That file imports the next component on the way down, which is faster than searching the whole repository.',
      ],
    },
    {
      tool: 'The editor\'s "Go to definition"',
      steps: [
        'Find where the component is used, for example <CartBadge /> in src/routes.tsx.',
        'Use the editor\'s "Go to definition" on the name; the editor jumps to the file that defines it, and "Go to references" shows who else uses it.',
        'Read the import path on the way back: a relative path such as ./cart/CartContext is the folder layout written down.',
      ],
    },
    {
      tool: 'Search for the visible text',
      steps: [
        'Search the repository for the exact words on screen, such as Cart: or Your cart, and keep the hits under src/.',
        'Open each hit and check whether the file is imported by the components you already read; a test file or an unused component is a hit with no importer.',
        'Use search to confirm a file you found by following the tree, not to choose the first hit: the first hit is sorted by name, not by what renders.',
      ],
    },
  ],
  versions: {
    same: 'Reading a project follows the same files in React 18 and 19: package.json, the entry point, the routes and the components are the project\'s own code, not React APIs that changed. The top-down order react.dev recommends in "Thinking in React" - start from the mock, break it into components, then find where the data lives - is the same reading order in both versions.',
    source: 'https://react.dev/learn/thinking-in-react',
  },
  review: [
    {
      snippet: `$ grep -rn "cart" src
src/archive/OldCartWidget.tsx:1: // An old cart widget from before the rewrite. ...
src/cart/CartContext.tsx:21:    const cart = useContext(CartContext);
...`,
      question:
        'A teammate greps for "cart" and opens the first match, src/archive/OldCartWidget.tsx. Why is that not the badge on screen?',
      choices: [
        'It is an old component that nothing imports, while CartBadge is rendered in the header through routes.tsx',
        'Grep cannot read JSX files, so the match is empty',
        'The badge is a class component, and grep only finds function components',
      ],
      answer: 0,
      why: 'A text search finds every place the word appears, including dead code and tests. The badge on screen is the component the tree renders, and that is CartBadge, reached from routes.tsx.',
    },
    {
      snippet: `package.json:
  "scripts": { "dev": "vite", "build": "tsc -b && vite build" }
index.html:
  <script type="module" src="/src/main.tsx"></script>`,
      question:
        'You have read the scripts in package.json. Which file do you open next, and why?',
      choices: [
        'src/main.tsx, because index.html names it as the entry point that starts the app',
        'tsconfig.json, because it lists every component in the project',
        'src/products/useProducts.ts, because data fetching is where a project always starts',
      ],
      answer: 0,
      why: 'The entry point is the first code the browser runs. It creates the root and renders the top component, so it is the next link in the chain from the page to the screen.',
    },
  ],
  learnMore: `I am learning React (reading level). Explain how to read an unfamiliar React project, from package.json and the entry point to the component on screen.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['ownership', 'data-flow'],
  pitfalls: [],
  // Only the two steps the lesson section names: finding the wrong file, and
  // the owner of the component that is actually on screen.
  troubleshooting: {
    locate:
      'The Bad tour has opened src/archive/OldCartWidget.tsx, an old widget with a count of its own. It is not in the tree that renders the page: nothing imports it, so it cannot draw the Cart badge in the header.',
    owner:
      'The badge on screen belongs to CartBadge in src/cart/CartContext.tsx. routes.tsx renders it inside the header and useCart supplies the count, so follow the visible text up to CartBadge, not to the first file whose text contains "cart".',
  },
};
