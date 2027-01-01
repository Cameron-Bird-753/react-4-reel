// Lesson r12: Reading capstone: review a code base
// (docs/architecture/curriculum.md, Reading & Reviewing track;
// docs/architecture/lessons-m11-spec.md section 0 and section r12). The demos
// live beside this file; the lesson text follows docs/architecture/
// lesson-spec.md sections 2, 5, 6, 10 and 11. The skill is the whole reading
// track applied to one small code base: read each file in the r02 order, ask
// the r05 checklist, ask the r08 questions where the code changed, and write
// one finding per problem in its Field Guide category.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { r12Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Before a siege, a captain walks the hold. Not up one stair and down the next,
        but wall by wall in a fixed order: gate first, then the stores, then the
        towers, then the well. At each wall the same questions: who holds the key,
        what starts and what stops, what arrives late, what someone has to reach, what
        is only guessed. The captain is not looking for something to admire. The
        captain is looking for the one weak point that will decide the night.
      </p>
      <p>
        Reading a code base is that walk. The files are the walls, and there is an
        order to them: what the project is built from, where it starts, the top
        component, the routes, the screen, and then the data behind it. At each file
        the same list of questions comes out. Who owns this value? What does this
        effect start, and where is the cleanup? Can an older answer overwrite a newer
        one? What names a row in a list? Can a keyboard reach the control? Where does
        the type stop being checked? Does anything outside become HTML?
      </p>
      <p>
        A change gets one more question: what moved? A rename and a tidy-up can hide a
        new effect with no cleanup, a key that changed, or a dependency that now runs
        on every keystroke. Read the change by what it does, not by how tidy it looks.
      </p>
      <p>
        Then write it down. One finding per problem, in the kind it belongs to, with
        the file, the evidence and the smallest fix. Nine good notes are worth more
        than one long complaint. The Good demo is the code base after that review: you
        can write a finding, then open the model review of ten findings one at a time.
        The Bad demo is the same code base before the review, with ten issues planted
        in it; reveal them and the viewer marks each line and links the Field Guide
        entry for the symptom.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        Read the code base in the order lesson r02 teaches, per file: props, state,
        derived values, effects, handlers, then JSX. Applied to a whole project, that
        order becomes the r01 walk as well: the package file, the entry point, the top
        component, the routes and the screen, then the data it reads. Lesson r05 adds
        the checklist built from the Field Guide categories, and lesson r08 adds the
        questions to ask of a change: did a new effect arrive without a cleanup, did a
        key change, did a dependency start changing on every render, did state move to
        a new owner?
      </p>
      <p>
        Each answer that names a problem becomes a <Term id="finding">finding</Term>:
        one symptom, the file and line as evidence, the cause, and the smallest fix.
        Giving it a <Term id="category">category</Term> from the Field Guide keeps the
        review balanced, because the categories are the questions: state and
        ownership, effects and cleanup, async and data, lists and keys, accessibility,
        TypeScript, security, errors. The <Term id="review-summary">review summary</Term>{' '}
        comes last: what the code base does, which findings block it, which can wait,
        and what was checked but found sound. &quot;Looks fine&quot; is not a summary;
        &quot;checked the three effects for cleanup and the four list rows for stable
        keys&quot; is.
      </p>
      <p>
        This code base has two features, Shop and Chat, and ten planted issues. Shop
        keeps cart items in <code>CartProvider</code>, but the seeded <code>ShopPage</code>{' '}
        keeps a second count, so two owners show two numbers. The seeded{' '}
        <code>LiveTicker</code> starts an interval with no cleanup, so each visit adds
        a timer that is never stopped. The seeded <code>SearchBox</code> writes every response it receives,
        so a slow older search can overwrite a newer one. The seeded{' '}
        <code>MessageList</code> uses the row index as the key, so a row is tied to a
        position instead of a message. The seeded quantity stepper puts the plus and
        minus clicks on <code>div</code> elements, which a keyboard cannot reach. The seeded{' '}
        <code>ChatProvider</code> builds a new context value on every render, so any
        render of the provider also renders every consumer. The seeded <code>product.ts</code> asserts an untyped
        response with <code>as Product</code>. The seeded <code>MessageBody</code>{' '}
        writes the message through <code>dangerouslySetInnerHTML</code>. The seeded{' '}
        <code>App</code> renders the chat without the error boundary the code base
        already has. The seeded <code>CartSummary</code> copies the derived total into
        state with an effect, so the first commit after a change holds the old total.
        None of these crashes a reader; each is a finding with a category, an
        evidence line and a fix.
      </p>
      <h3>Checklist: questions to ask of each file</h3>
      <ul>
        <li>
          <strong>Ownership:</strong> which component or provider owns this value, and
          is there a second copy anywhere else?
        </li>
        <li>
          <strong>Effects:</strong> what does each effect start, and what does its
          cleanup stop?
        </li>
        <li>
          <strong>Async:</strong> can older work still write after newer work has
          started, and who may write last?
        </li>
        <li>
          <strong>Keys:</strong> what identifies a row after a sort, a filter or a
          delete, and is it the data or the position?
        </li>
        <li>
          <strong>Accessibility:</strong> can a keyboard reach and operate every
          control, and does it have the right role and name?
        </li>
        <li>
          <strong>Types:</strong> where does the code check outside data, and where
          does <code>as</code> or <code>!</code> only silence the checker?
        </li>
        <li>
          <strong>Safety:</strong> does outside text become HTML, a URL, or a secret in
          the bundle?
        </li>
        <li>
          <strong>Failure:</strong> if this component throws, what catches it, and what
          does the user see?
        </li>
      </ul>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: ten seeded issues in one code base</h3>
      <p>
        Select &quot;Bad: ten seeded issues&quot;. This is the same Shop + Chat code
        base before the review. Read the files first and write what you would send;
        then click &quot;Reveal the next issue&quot; or &quot;Reveal all ten
        issues&quot;. Each reveal opens the file that holds the issue, marks the line
        in the viewer, and shows the symptom, the cause and a link to the Field Guide
        entry for that kind of bug. The code is only shown as text, so nothing in it
        runs here: each item below says what you would see if it did.
      </p>
      <p>
        The Good variant is the same code base after the review. Its viewer shows the
        fixed files, the review form records a finding by category, and the model
        review lists the ten findings with the cause and the fix. Compare your note
        with the model comment; a useful finding names the file and the evidence, not
        just the feeling that something is off.
      </p>

      <h4>1. Ownership: a second cart count in ShopPage</h4>
      <p>
        On screen the page says &quot;Cart: 0 items&quot; while the summary total
        follows the items, so the two numbers disagree after a product is added. Why:
        the items are owned by <code>CartProvider</code>, but <code>ShopPage</code>{' '}
        keeps its own <code>count</code> state and never updates it from the items.
        Two owners, one value. The fix is to read the count from the provider.
      </p>

      <h4>2. Effect cleanup: the interval in LiveTicker</h4>
      <p>
        Open the chat, close it and open it again: the &quot;Live for&quot; counter
        starts again from 0 and looks right, but the first timer is still running. Why:
        the effect starts an interval and returns no cleanup, so every mount adds a
        timer and no unmount clears one. Under StrictMode, which runs the effect twice
        in development, the counter would climb by two a second. The fix is a cleanup
        that calls <code>clearInterval</code>.
      </p>

      <h4>3. Async order: a stale search result</h4>
      <p>
        Type &quot;ink&quot; then quickly &quot;quill&quot;: the results can jump back
        to the ink matches after the quill query was sent. Why: each keystroke starts a
        request and every response may call <code>setResults</code>; the network
        decides which answer lands last. The fix is an ignore flag set in the effect
        cleanup, so only the newest query may write.
      </p>

      <h4>4. Index keys: the position used as identity</h4>
      <p>
        Nothing is wrong on screen today: messages are only added at the end, and a row
        keeps no state. Why it is still a finding: <code>key={'{index}'}</code> ties the
        row to its place in the list, so once messages can be deleted, reordered or
        inserted at the top, a row and its state would be reused for a different message.
        The fix is <code>key={'{message.id}'}</code>.
      </p>

      <h4>5. Accessibility: the plus and minus controls are divs</h4>
      <p>
        A keyboard user cannot Tab to either control, so the quantity cannot be changed
        without a mouse. Why: a <code>div</code> has no button role, no focus and no
        keyboard activation. The fix is a real <code>button</code> element.
      </p>

      <h4>6. Context: a new value object on every render</h4>
      <p>
        You would not see this one yet: the provider renders only when the messages
        change or when <code>App</code> renders. Why it is still a finding:{' '}
        <code>ChatProvider</code> builds <code>{'{ messages, send }'}</code> during
        render, and a context value is compared by identity, so any other render of the
        provider would render every consumer too. Typing in the chat draft is a
        different thing: the draft is state in <code>ChatRoom</code>, so its rows render
        because their parent does. The fix is a stable value with <code>useMemo</code>.
      </p>

      <h4>7. TypeScript: an untyped response asserted to be a Product</h4>
      <p>
        A response with a missing field passes the type check and fails later, where
        the value is used (no screen here calls <code>loadProduct</code> yet). Why: <code>data as Product</code> tells the
        checker to believe a shape that was never checked. The fix is a type guard at
        the boundary that throws a clear error.
      </p>

      <h4>8. Security: a message body rendered as HTML</h4>
      <p>
        A message that contains HTML changes the page instead of showing its text, and
        markup such as an image with an <code>onerror</code> attribute runs script (a
        plain <code>&lt;script&gt;</code> tag added this way does not run). Why: <code>dangerouslySetInnerHTML</code> writes
        the message into the DOM as markup, and React does not sanitise it. The fix is
        to render the message as text.
      </p>

      <h4>9. Errors: the chat rendered without a boundary</h4>
      <p>
        One chat error during render blanks the whole app, including the shop. Why:
        <code>ChatRoom</code> is rendered directly, so a render error travels to the
        root with nothing to catch it and React unmounts the tree. The fix is the{' '}
        <code>WidgetBoundary</code> the code base already has.
      </p>

      <h4>10. Derived state: the cart total copied in an effect</h4>
      <p>
        After the cart changes, React first renders the previous total and only then
        renders the new one. Why:
        the total is derived from the items, but <code>CartSummary</code> stores it in
        state and synchronises it with an effect, so the first render after a change
        still sees the old value. The fix is to calculate the total during render (or
        in the provider).
      </p>
    </div>
  );
}

export const r12Lesson: Lesson = {
  id: 'r12',
  track: 'reading',
  lab: 'shop',
  title: 'Reading capstone: review a code base',
  plainGoal:
    'Review a small multi-file Shop + Chat code base: read each file in the r02 order, ask the r05 checklist and the r08 change questions, record one finding per problem in its Field Guide category, and compare the review with the model review of ten findings.',
  variants: r12Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'The r02 reading order, per file',
      steps: [
        'Read one file at a time in the r02 order: props, state, derived values, effects, handlers, JSX. Note the values the file owns before reading how it uses them.',
        'Start from package.json and the entry point, follow the top component to the screen, then follow the data back to its owner. Lesson r01 is the same walk.',
        'Keep the file open in the viewer and mark the line that proves each finding; a finding without a file and a line is only a feeling.',
      ],
    },
    {
      tool: 'The r05 checklist, per category',
      steps: [
        'Ask the r05 questions of every file: who owns the value, what the effect starts and where the cleanup is, whether an older response can overwrite a newer one, what names a list row.',
        'Then ask the rest of the checklist: can the keyboard reach the control, where does the type stop being checked, does outside text become HTML.',
        'Write one finding per problem with its category, so the review covers every kind of bug instead of only the first kind you noticed.',
      ],
    },
    {
      tool: 'The r08 diff questions, before and after',
      steps: [
        'Before trusting a tidy diff, ask what it adds: a new effect without a cleanup, a key that changed, a dependency that now changes on every render, state that moved to a new owner.',
        'This code base is only text here. On a real branch, run it and watch: log lines for effects that run too often, the Elements panel for a changed id or a removed node, the Network panel for requests that start again.',
        'Compare what you saw with the review: a finding the run confirms is ready to send. A latent one, with nothing to see yet, is still worth sending if you say so.',
      ],
    },
    {
      tool: 'The Field Guide entry for the symptom',
      steps: [
        'Open the Field Guide entry linked from the finding and read its causes, how-to-confirm steps and fix. If the entry does not describe what you see, the symptom is not yet understood.',
        'Use the entry to make the finding reproducible: name the tool and the observation, then the smallest change that would settle it.',
        'Link the entry in the review so the next reader starts from the symptom instead of repeating the search.',
      ],
    },
  ],
  versions: {
    same: 'The review method does not change between React 18 and 19: the r02 reading order, the r05 checklist, the r08 change questions and the Field Guide categories are the same, and every seeded issue here (ownership, cleanup, async order, index keys, a div button, a context value object, an as cast, raw HTML, a missing boundary and derived state in an effect) also exists in React 18 code. The code base is read as text. One line of it is React 19 only: the providers write <CartContext value={value}>, which React 18 writes as <CartContext.Provider value={value}>.',
    source: 'https://react.dev/learn',
  },
  review: [
    {
      snippet: `useEffect(() => {
  if (query.trim() === '') {
    setResults([]);
    return;
  }
  fetch('/api/search?q=' + encodeURIComponent(query))
    .then((response) => response.json())
    .then((data: SearchResult[]) => setResults(data));
}, [query]);`,
      question:
        'Someone types "ink" and then "quill" before the first request answers. Which review comment belongs on this effect?',
      choices: [
        'The effect writes every response it receives, so the slower "ink" answer can overwrite the newer "quill" result. Set an ignore flag, check it before setResults, and set it in the cleanup. Category: Async and data.',
        'The dependency array is missing results, so the effect does not run again when the results change. Add results to the dependencies.',
        'The effect should call setResults in the cleanup instead, so the list is cleared when the query changes. Category: Effects and cleanup.',
      ],
      answer: 0,
      why: 'Requests have no guaranteed order. The query is the dependency, so each keystroke starts a new request, but every promise may still call setResults. An ignore flag owned by the effect closure lets only the newest run write, and the cleanup marks the old one ignored. Adding results to the deps would loop, and clearing in the cleanup would hide every result.',
    },
    {
      snippet: `function MessageBody({ message }: { message: ChatMessage }) {
  return <p dangerouslySetInnerHTML={{ __html: message.body }} />;
}`,
      question:
        'This renders a chat message. Which review comment and category are accurate?',
      choices: [
        'The message text is written into the DOM as HTML, so any markup in a message is used, including attributes such as onerror that run script. Render it as text; sanitise only if HTML is genuinely required. Category: Security.',
        'The component should memoise the message prop so a long chat does not re-render on every keystroke. Category: Performance.',
        'dangerouslySetInnerHTML needs a key prop so React can tell messages apart. Add key={message.id}. Category: Lists and keys.',
      ],
      answer: 0,
      why: 'dangerouslySetInnerHTML bypasses React’s text escaping: the string becomes markup, so user text can inject elements and scripts (the r04 XSS lesson). The safe default is to render {message.body} as text. Memoisation and keys do not make untrusted HTML safe, and the key belongs on the list row, not on this element.',
    },
  ],
  learnMore: `I am learning React (reading level). Explain how to review a small multi-file React code base, one finding at a time. I understand the r02 reading order, the r05 checklist, the r08 diff questions, ownership, effects and cleanup, async order, keys, semantic HTML, TypeScript at the boundary and the security of rendered text.
1. Explain it in plain language first, then technically.
2. Show a good file and 2 common wrong versions with hidden bugs, and what goes wrong in each (what the user would see, and why).
3. Show how I would confirm the bug with browser DevTools or React DevTools, and how I would write the finding.
4. Note anything that differs between React 18 and 19.
5. Give me a small multi-file code base to review with a hidden bug, and wait for my answer.`,
  concepts: [
    'ownership',
    'data-flow',
    'pure-render',
    'snapshot',
    'identity',
    'effects-sync',
    'async-order',
    'semantic-dom',
  ],
  pitfalls: [
    'two-places-different-values',
    'clock-runs-faster',
    'old-results-appear',
    'typed-text-jumps-row',
    'cant-reach-with-tab',
    'everything-rerenders-when-typing',
    'ts-happy-app-crashes',
    'script-runs-from-user-text',
    'whole-page-blank',
    'derived-value-out-of-sync',
  ],
  troubleshooting: {
    describe:
      'This code base is only text here, so these steps are for running it in a project of your own. Write down the expected and the actual result before touching code, with the exact steps: which file, which action, how many messages or keystrokes. Start with one symptom, for example "the cart count stays at 0 after I add a quill", and write the steps to reproduce it.',
    locate:
      'Use the React DevTools Components picker on the part of the screen that shows the wrong thing, then the Elements panel for the DOM behind it. For the count, the picker lands on ShopPage; for a chat message, on MessageBody; for the plus control, the Accessibility pane shows no button role.',
    owner:
      'Walk up to the owner of the value. The cart items are owned by CartProvider, not by ShopPage, so the second count is the finding. The chat messages are owned by ChatProvider, so the context value is built there. The search results are owned by SearchBox, so the ignore flag belongs in its effect. The total is derived from the items, so it belongs in render, not in CartSummary state.',
    inspect:
      'At the owner, read the hook values in React DevTools: the copied count next to the provider items, the search results after the second query, the total before and after an add. Compare the value before and after the action, not only at the end.',
    order:
      'Read the order of events. A console.log in the interval callback shows timers still running after the chat closes; the Network panel shows the two search requests and which answer came back last; the Elements panel shows message markup that became real elements. The order tells you whether the wrong value came from work that ran too often, too late, or at all.',
    hypothesis:
      'Write one sentence for one finding, change only that line, reload and repeat the same steps. For example: "the ticker adds a timer on every mount and never clears it"; add the cleanup and only the open chat has a timer. Keep the other nine findings separate; one cause per review comment is easier to act on than one large rewrite.',
    prevent:
      'For each finding, write the smallest check that would have caught it: a test that adds a product and reads the cart count, a test that inserts a message at the top and checks each row keeps its own state, a test that mounts, unmounts and counts timers for the interval, a render-count test for the context value, a test that resolves two searches out of order, a keyboard test for the plus button, a test that rejects a wrong product shape, a test that asserts the message text is not parsed as HTML, a rejected-render test for the boundary, and a render-count or value test for the copied total. Keep the hooks lint rule and the TypeScript checker on, turn StrictMode on (this main.tsx does not use it yet), and link the Field Guide entry so the next reviewer starts from the symptom.',
  },
};

