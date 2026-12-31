// Lesson b06: debug kit 1 - the browser DevTools and the seven-step
// troubleshooting method (docs/architecture/lessons-m6-spec.md section b06 and
// section 0). The demos live beside this file; the lesson text follows
// docs/architecture/lesson-spec.md sections 2, 5 and 6. The worked example in
// the troubleshooting notes is b05's Bad variant, and the What breaks section
// walks the seven steps once for this lesson's typo.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { b06Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A good mechanic does not replace parts at random. First they listen to the
        engine, then they look at the part that moves, then they change one part and
        listen again. Debugging a page works the same way.
      </p>
      <p>
        The browser comes with the workshop. The <strong>Console</strong> is where the
        page talks: messages your code writes, and red errors when something breaks.
        <strong>Sources</strong> shows the code and can stop it on one line so you can look
        at the values. The <strong>Network</strong> panel lists the requests the page
        makes and when each answer comes back.
      </p>
      <p>
        The Good order adds up Tea, Bread and Jam and shows 9.00. It also loads its price
        list with a request: the status line says &quot;loading...&quot; and then
        &quot;loaded at N ms&quot;. Every Add click writes one line to the Console and one
        to the log on the page. Load prices writes a line when it sends the request and
        another when the answer is used; an ignored answer is noted only in the log on the
        page. The Bad &quot;typo&quot; version has one wrong id, so &quot;Add Jam&quot; throws an error; the demo catches it and puts the Console text
        in a box. The Bad &quot;stale&quot; version is clicked twice: the first answer that
        arrives sets the price list, and the second answer is ignored.
      </p>
      <p>
        The seven steps keep you from guessing. Say what should happen and what does
        happen. Find where on the page it shows. Find which code owns that value. Look at
        the value now and after the action. Check the order in which things ran. Change one
        thing and check again. Then prevent the bug from coming back with a test or a rule.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        The browser <Term id="devtools">DevTools</Term> are four panels that answer four
        questions. The <Term id="console">Console</Term> holds the messages and errors your
        code produces; an error line ends with a file:line link, and clicking it opens
        Sources at the line that threw. The <Term id="network-tab">Network panel</Term>{' '}
        lists every request with its status, size and timing, and can throttle the
        connection so a race becomes easy to watch. Sources lets you set a{' '}
        <Term id="breakpoint">breakpoint</Term> on one line: the page pauses before that
        line runs, the Scope pane shows the local values, and <em>step over</em> runs one
        line at a time.
      </p>
      <p>
        The demos simulate their requests with fakeApi, so they log the send and arrival
        order on the page instead of filling the real Network panel; the same order in a
        real app appears as Network entries with their own times.
      </p>
      <p>
        A <Term id="stack-trace">stack trace</Term> is the list of calls printed with an
        error, newest first. Read it top-down: the first frame is where the error was
        thrown, and the first frame that names <em>your</em> file is the line you can
        change. Frames above it belong to the browser or a library. The{' '}
        <Term id="troubleshooting-method">seven-step troubleshooting method</Term> turns
        that reading into a repeat: describe, locate, find the owner, inspect, check the
        order, test one hypothesis, then prevent.
      </p>
      <p>
        The typo demo shows the whole chain without an uncaught error: the handler catches
        the TypeError, stores its message and the first four stack lines, and renders them
        in the box. The stale demo shows the opposite mistake: two requests are in flight,
        and the code has no request id, so the answer that arrives first decides which list
        the total uses (lesson b04's rule).
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: typo crashes the add (the seven steps once)</h3>
      <p>
        <strong>1. Describe.</strong> Expected: clicking &quot;Add Jam&quot; puts Jam in
        the order and the total becomes 2.00. Actual: the order stays empty and the total
        stays 0.00; a box titled &quot;What the Console shows&quot; appears.
      </p>
      <p>
        <strong>2. Locate.</strong> Both the order line and the total are in the demo. The
        order line is the first thing that did not change; the box is new.
      </p>
      <p>
        <strong>3. Find the owner.</strong> The value comes from the addItem handler in
        <code>typo-crashes-add.bad.tsx</code> (the same code the Good variant runs with
        correct ids). React state only stores the result; the lookup belongs to the
        handler.
      </p>
      <p>
        <strong>4. Inspect.</strong> The box says{' '}
        <code>Cannot read properties of undefined (reading &apos;price&apos;)</code>. Put a
        breakpoint on the line <code>const price = product.price;</code>; the Scope pane
        shows <code>product</code> is undefined and <code>productId</code> is{' '}
        <code>&quot;jamm&quot;</code>, not <code>&quot;jam&quot;</code>.
      </p>
      <p>
        <strong>5. Order of events.</strong> The click logs its line, then the lookup
        returns undefined, then the read of <code>.price</code> throws. The throw happens
        before <code>setOrder</code>, so the order never changes.
      </p>
      <p>
        <strong>6. One hypothesis, smallest change.</strong> Hypothesis: the id is the
        only wrong thing. Change &quot;jamm&quot; to &quot;jam&quot; and click again: the
        order updates and the total becomes 2.00. One change, one re-check.
      </p>
      <p>
        <strong>7. Prevent.</strong> A test that clicks &quot;Add Jam&quot; and expects a
        line in the order would catch this. So would a checked list of product ids at the
        data border, which is what the types in b08 give you.
      </p>

      <h3>Bad: stale price list</h3>
      <p>
        Set the Slow network slider high and click &quot;Load prices&quot; twice quickly.
        The on-screen log shows both requests sent, then the first answer arriving and
        setting the list, then the second answer arriving and being ignored. The status
        line says the prices come from load #1, and the total uses that list.
      </p>
      <p>
        Why: the code keeps a <code>loaded</code> flag and no request id. The first answer
        to arrive sets the flag; every later answer returns early. If the later request was
        the fresher price list, the total now shows older prices. Lesson b04&apos;s fix is
        the shape to copy: give each request an id and let only the newest id write.
      </p>
    </div>
  );
}

export const b06Lesson: Lesson = {
  id: 'b06',
  track: 'beginner',
  lab: 'clock',
  title: 'Debug kit 1: DevTools and the seven-step method',
  plainGoal:
    'Use the Console, Sources and Network panels, read a stack trace from the top, and follow the seven troubleshooting steps on a real wrong result.',
  variants: b06Variants,
  controls: ['mount', 'slowNetwork'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Console',
      steps: [
        'Open DevTools and select Console, then set the Bad typo variant and click "Add Jam".',
        'The demo shows its own box; in a real app the same message would appear as a red line: "Uncaught TypeError: Cannot read properties of undefined (reading \'price\')".',
        'In a real app, click the file:line link at the right end of that red line to open Sources on the line that threw. This demo catches the error, so here the Console shows only the "[b06 bad] add jamm" line.',
        'On the Good variant, click "Add Tea": a "[b06 good] add Tea: 3" line appears in the Console, and the log on the page gains "Add Tea: 3 added to the order".',
      ],
    },
    {
      tool: 'Sources: breakpoint, step over, Scope',
      steps: [
        'Open Sources, find the Bad demo file and click the line number at `const price = product.price;` to set a breakpoint.',
        'Click "Add Jam": the page pauses before the line runs. The Scope pane lists productId as "jamm" and product as undefined.',
        'Press "Step over" once: that line throws and execution jumps to the catch block. Because the demo catches the error, the Console shows no red line; the box on the page shows the message. Remove the breakpoint and resume to let the page continue.',
      ],
    },
    {
      tool: 'Network',
      steps: [
        'Open the Network panel and click "Load prices" on the Good variant: in a real app the request appears with its status and timing.',
        'The demos simulate their requests with fakeApi, so watch their on-screen log instead: it prints sent, arrived and ignored in order, the same information the Network panel gives for real requests.',
        'Use the Slow network slider and click "Load prices" twice on the Bad stale variant: the log shows both answers and which one the total kept.',
      ],
    },
    {
      tool: 'Stack trace: read top-down',
      steps: [
        'In the Bad typo demo, read the first line of the box: it names the error and the property that was read, not the misspelled id.',
        'Read the stack lines under it from the top: the first frame is inside addItem in your own file, so start there; below it are the onClick line in the same file and then React dispatching the click. The line numbers in the box count lines in the code the browser runs, not in the code viewer, so find the statement `const price = product.price;` by its text.',
        'Stop at the first frame that names your file. That is the line you can fix; the frames below it only say how the code was reached.',
      ],
    },
  ],
  versions: {
    same: 'This lesson is about the browser, not React: React 18 and 19 run in the same DevTools, produce the same Console error text and stack traces for a thrown TypeError, and list real requests in the same Network panel. React DevTools is a separate browser extension that adds the Components and Profiler panels, and it works with both versions.',
    source: 'https://react.dev/learn/react-developer-tools',
  },
  review: [
    {
      snippet: `const PRICES = JSON.parse('{"tea":{"price":3},"jam":{"price":2}}');
function addJam() {
  const product = PRICES.jamm;
  setOrder([...order, product.price]);
}`,
      question:
        "The Console says Cannot read properties of undefined (reading 'price'). What is the bug?",
      choices: [
        'The id jamm does not exist, so product is undefined before .price is read',
        'setOrder must be called twice to store the new order',
        'JSON.parse has to run inside a useEffect',
      ],
      answer: 0,
      why: 'The fixture has a jam key, not jamm. PRICES.jamm is undefined, and the very next line reads .price on it, so the error names price while the real mistake is the key. Renaming the key is the smallest change; the other choices change code that is not involved.',
    },
    {
      snippet: `const loaded = useRef(false);
async function loadPrices() {
  const answer = await fakeApi('/prices', {}, PRICES);
  if (loaded.current) return;
  loaded.current = true;
  setPrices(answer);
}`,
      question:
        'On a slow network you click "Load prices" twice. Why can the total keep the first price list?',
      choices: [
        'The first answer sets loaded, so the second answer returns before setPrices runs',
        'fakeApi only allows one request at a time',
        'The total is a value that React caches between clicks',
      ],
      answer: 0,
      why: 'The guard answers "has a list been loaded?", not "is this answer the newest one?". The first answer to arrive flips loaded; the later answer hits the early return. A request id compared with the newest id is the fix (b04), not a flag.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain how to debug with the browser DevTools: the Console, Sources breakpoints and the Scope pane, the Network panel, and reading a stack trace top-down. I understand components, functions, the DOM, and the idea that a request returns later.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: [],
  pitfalls: ['stack-trace-reading', 'cannot-read-properties-of-undefined'],
  // All seven steps, filled in for b05's Bad variant (the drifting badge) as
  // the worked example the curriculum's troubleshooting method asks for.
  troubleshooting: {
    describe:
      'Worked example, b05 Bad variant: expected the badge "Count: N" and the big number to show the same N. Actual: after "+1, +1, -1" the badge says "Count: 2" while the big number says "1".',
    locate:
      'Both displays are nodes inside the b05 demo: a <p class="counter-badge"> and an <output aria-label="Big number">. Their textContent is written by paintBadge() and paintBig().',
    owner:
      'The demo effect owns both copies: badgeCount and bigCount are two variables set up in the effect, and each paint function owns one display. There is no single owner of the number, which is the bug.',
    inspect:
      'Select the badge in Elements and read $0.textContent in the Console; select the output and repeat. The strings "Count: 2" and "1" differ. With "Break on > subtree modifications" on the demo container, "-1" pauses only for the big number.',
    order:
      'The click order is +1, +1, -1. The two +1 clicks write and paint both copies; the -1 click writes and paints only bigCount. The badge still holds the value from the second +1, and no later action repaints both copies.',
    hypothesis:
      'Hypothesis: one write path is missing. Change one thing - make the minus handler also update and paint the badge - and click "+1, +1, -1" again: the two displays agree. Revert it to see the bug return.',
    prevent:
      'Keep one count and one paint() function, as the b05 Good variant does, and add a test that asserts both displays after the sequence. In React this becomes one state owner and one render (b09).',
  },
};
