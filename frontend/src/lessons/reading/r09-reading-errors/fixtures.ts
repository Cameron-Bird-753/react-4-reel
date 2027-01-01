// Error fixtures lesson r09 reads (docs/architecture/lessons-m11-spec.md
// section r09). The errors are fixture text, never thrown by running code: the
// demos render the text and their own viewers. Each fixture carries the parts
// a reader needs - the message, where it happened, the component stack when
// React supplied one, the first frame that names your own code, and the next
// step - so the viewer can split one error into them.
//
// The five fixtures are the five kinds the section names: a React render error
// with a component stack, a TypeScript compile error, a browser TypeError, a
// network error, and a minified production React error with its decoder link.

export type ErrorKind = 'react' | 'typescript' | 'browser' | 'network' | 'minified';

export type ErrorFixture = {
  id: string;
  title: string;
  kind: ErrorKind;
  // The first line of the error: the type and the detail.
  message: string;
  // The file, line or tool the reader should look at first.
  where: string;
  // React's component stack, or null when no component was rendering.
  componentStack: string | null;
  // The first frame that names the reader's own code.
  firstFrame: string;
  // What to do with the error next.
  nextStep: string;
  // The error text exactly as the tool prints it.
  raw: string;
};

export const ERROR_FIXTURES: readonly ErrorFixture[] = [
  {
    id: 'react-render',
    title: 'A React render error',
    kind: 'react',
    message: "Cannot read properties of undefined (reading 'name')",
    where: 'The error happened while React rendered ProductCard in Shop.tsx; the first frame under the message names your file.',
    componentStack:
      'ProductCard (Shop.tsx:14:5) -> ProductList (Shop.tsx:41:11) -> App (App.tsx:9:5). React 19 prints only the line that names the component; an error boundary receives this list as info.componentStack.',
    firstFrame:
      'ProductCard at Shop.tsx:18:24 - the line that reads product.name; product is undefined because no product with that id is in the list.',
    nextStep:
      'Open Shop.tsx at line 18, inspect product in the Scope pane, and give the lookup a value before it is read.',
    raw: `Uncaught TypeError: Cannot read properties of undefined (reading 'name')
    at ProductCard (Shop.tsx:18:24)
    at Object.react_stack_bottom_frame (react-dom_client.js:14178:12)
    at renderWithHooks (react-dom_client.js:4420:19)
    at updateFunctionComponent (react-dom_client.js:5811:16)
    at beginWork (react-dom_client.js:6427:20)

An error occurred in the <ProductCard> component. Consider adding an error boundary to your tree to customize error handling behavior.`,
  },
  {
    id: 'typescript-compile',
    title: 'A TypeScript compile error',
    kind: 'typescript',
    message: "'cart' is possibly 'undefined' (TS18048)",
    where: 'src/shop/CartTotal.tsx, line 12, column 21: TypeScript points at cart before it is read.',
    componentStack: null,
    firstFrame:
      'src/shop/CartTotal.tsx:12:21 - cart may be undefined at cart.total; guard the value or give the prop a default.',
    nextStep:
      'Fix the line the compiler names: there is no runtime stack here, because the type checker found this by reading the code, not by running it.',
    raw: `src/shop/CartTotal.tsx:12:21 - error TS18048: 'cart' is possibly 'undefined'.

12   return <p>Total: {cart.total.toFixed(2)}</p>;
                       ~~~~`,
  },
  {
    id: 'browser-typeerror',
    title: 'A browser TypeError',
    kind: 'browser',
    message: 'items is not iterable',
    where: 'The browser threw in totalItems in cart.js; the Console link opens Sources at the throwing line.',
    componentStack: null,
    firstFrame:
      'totalItems at cart.js:7:22 - the for...of over items; the value passed in was undefined.',
    nextStep:
      'Open the first frame in Sources and inspect items in the Scope pane before the loop.',
    raw: `Uncaught TypeError: items is not iterable
    at totalItems (cart.js:7:22)
    at renderCart (cart.js:26:18)
    at onClick (cart.js:41:15)
    at executeDispatch (react-dom_client.js:9942:5)
    at dispatchEvent (react-dom_client.js:12549:29)`,
  },
  {
    id: 'network',
    title: 'A network error',
    kind: 'network',
    message: 'Checkout failed with status 500',
    where: 'Network tab: the POST /api/checkout request returned 500; the Console error is the rejection of the promise that awaited it.',
    componentStack: null,
    firstFrame:
      'postCheckout at checkout.ts:23:11 - where the response status is checked and the error is thrown.',
    nextStep:
      'Read the response body in the Network tab first; the frame tells you where the failure surfaced, not why the server failed.',
    raw: `POST /api/checkout 500 (Internal Server Error)

Uncaught (in promise) Error: Checkout failed with status 500
    at postCheckout (checkout.ts:23:11)
    at async submitOrder (checkout.ts:56:5)`,
  },
  {
    id: 'minified',
    title: 'A minified production error',
    kind: 'minified',
    message: 'Minified React error #185, with a link to https://react.dev/errors/185',
    where: 'A production build: the frames name the bundled file (index-Bq3xK2Za.js), where React and your code are minified together.',
    componentStack: null,
    firstFrame:
      'No frame names your code as you wrote it: index-Bq3xK2Za.js:1:38412 is a position in the minified bundle. Open the decoder link first; if the build published source maps, DevTools can map the frames back to the original files.',
    nextStep:
      'Open https://react.dev/errors/185. If the build published source maps (in Vite, build.sourcemap), the Console and Sources show original files instead of the bundle.',
    raw: `Uncaught Error: Minified React error #185; visit https://react.dev/errors/185 for the full message or use the non-minified dev environment for full errors and additional helpful warnings.
    at yc (index-Bq3xK2Za.js:1:38412)
    at jc (index-Bq3xK2Za.js:1:39851)
    at bc (index-Bq3xK2Za.js:1:36210)`,
  },
];

export type WrongReading = {
  id: string;
  title: string;
  // The frame a reader who starts at the bottom (or the last line) meets first.
  startingPoint: string;
  // Where that reading leads: code the reader did not write.
  deadEnd: string;
  // The frame that is actually useful.
  rightFrame: string;
};

// The Bad variant reads three of the same errors from the bottom up or as one
// last line, and shows the library-frame dead end beside the right frame.
export const WRONG_READINGS: readonly WrongReading[] = [
  {
    id: 'react-bottom-up',
    title: 'The React error, read from the bottom',
    startingPoint: 'Start at the last line of the stack: at beginWork (react-dom_client.js:6427:20).',
    deadEnd:
      'That frame belongs to React itself. The bottom of the stack is the oldest call, so this reading is now inside library internals: react-dom_client.js (the name the Vite dev server gives react-dom/client) is installed code, not a file you can fix.',
    rightFrame:
      'The right frame is ProductCard at Shop.tsx:18:24, the first frame that names your code and the line whose product.name read threw.',
  },
  {
    id: 'minified-last-line',
    title: 'The minified React error, read as one last line',
    startingPoint: 'Take only the last line: at bc (index-Bq3xK2Za.js:1:36210).',
    deadEnd:
      'A minified frame has no useful name or line, and its file is the whole bundle, React and your code together; reading from the bottom cannot lead to a line you wrote. The stack is a dead end until you decode the message or have source maps.',
    rightFrame:
      'The right first step is the decoder page, https://react.dev/errors/185, and then source maps, if the build published them, to turn bundle positions into original files.',
  },
  {
    id: 'browser-bottom-up',
    title: 'The browser TypeError, read from the bottom',
    startingPoint: 'Start at the last line: at dispatchEvent (react-dom_client.js:12549:29).',
    deadEnd:
      "The click dispatch lives in React's event system, so the last line points into react-dom_client.js; there is nothing to fix there. The call that failed is at the top of the stack.",
    rightFrame:
      'The right frame is totalItems at cart.js:7:22, where the for...of over items threw because items was undefined.',
  },
];
