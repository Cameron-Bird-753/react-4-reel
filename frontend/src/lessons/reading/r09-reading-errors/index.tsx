// Lesson r09: Reading error messages and stack traces
// (docs/architecture/curriculum.md, Reading & Reviewing track;
// docs/architecture/lessons-m11-spec.md section r09). The demos live beside
// this file; the lesson text follows docs/architecture/lesson-spec.md sections
// 2, 5, 6, 10 and 11. The skill is reading an error for the part that names
// your own code - the message, the where, the component stack, the first frame
// in your file - instead of reading a stack from the bottom and landing in a
// library.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { r09Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A parcel arrives damaged, with a delivery note. The first line says what broke:
        the box was crushed. The lines under it list every stop the parcel made, newest
        stop first, from your doorstep back to the depot. Most of those stops are not
        where the damage happened. You read down from the top until the note names the
        place where the parcel was actually handled badly.
      </p>
      <p>
        An error message works the same way. The first line is the message: what failed,
        in one sentence. The lines under it are the stack trace: the calls that led to the
        failure, newest first. Each line names a function and a place in a file. The first
        line that names a file you wrote is usually the line to open. Lines above it, if
        there are any, are library or browser code that your line called; the lines below it are the
        callers, so they show how your line was reached.
      </p>
      <p>
        React adds one more clue for errors that happen while it draws the screen: the
        component stack. It lists the components the failed component sat inside, from the
        component itself up to the top of the page. A TypeScript compile error is simpler:
        a checker found it by reading your code, not by running it, so it gives a file, a line, a column and a code instead of a stack.
        A network error is split between the Console, which shows the rejection, and the
        Network tab, which shows the response. A production build hides the long message
        and leaves a short code and a link to explain it.
      </p>
      <p>
        The Good demo shows five errors: a React render error with its component stack, a
        TypeScript compile error, a browser TypeError, a network error and a minified
        production error. Pick one and the viewer splits it into the message, where it
        happened, the component stack, your first frame and the next step. The Bad demo
        reads the same errors from the bottom or only from the last line; every reading
        lands in library code, with the right frame shown beside it.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        A <Term id="stack-trace">stack trace</Term> is the call stack printed with an
        error. The throwing frame comes first; each frame is a function name and a{' '}
        <code>file:line:column</code>. Read from the top and stop at the first frame that
        names your own file: that is the call that ran your line, and usually the line to
        open. The frames below it are the callers, so they show how the code was reached,
        not where it failed.
      </p>
      <p>
        A React render error also has a{' '}
        <Term id="component-stack">component stack</Term>: the component tree that was
        rendering, from the failed component up through its parents. React 19 prints a
        line after the error that names the failed component and passes the full component
        stack to error boundaries (<code>info.componentStack</code>); React 18 printed the
        whole list in the Console. It answers &quot;which part of the page was being
        drawn?&quot;, while the call stack answers &quot;which function threw?&quot;. Read
        the failed component first, then walk up the tree; a component stack entry is not
        a file line, so do not confuse its <code>at Component (file:line)</code> notes with
        the throwing frame.
      </p>
      <p>
        A TypeScript compile error is a diagnostic, not a runtime stack: it names{' '}
        <code>file:line:column</code> and an error code such as TS18048. The type checker
        reports it: <code>tsc</code>, and a build script that runs it, fail until it is
        fixed, but the Vite dev server does not check types, so the app may still run. A
        network error can surface in the Console as an unhandled
        promise rejection, but the status and the response body live in the Network tab;
        the stack frame tells you where the failure surfaced, not why the server returned
        it. A <Term id="minified-error">minified error</Term> is a production build that
        replaced the long React message with a short code and a link. Open the{' '}
        <Term id="error-decoder">decoder page</Term> for that code to read the full
        message, then use the app&apos;s <Term id="source-map">source map</Term> in Sources
        to turn positions in the minified bundle back into the original files and lines,
        if the build published source maps.
      </p>
      <p>
        React 19 lets a root report errors through <code>onCaughtError</code> and{' '}
        <code>onUncaughtError</code>; error boundaries and that reporting are{' '}
        <a href="#/lesson/i10">lesson i10</a>. The reading method does not change: message
        first, then the first frame in your file, then the component tree.
      </p>
      <h3>Checklist: questions to ask of an error</h3>
      <ul>
        <li>
          <strong>What failed?</strong> Read the first line as a sentence: the error type
          and the detail, such as <code>Cannot read properties of undefined</code>.
        </li>
        <li>
          <strong>Where did it fail?</strong> Find the first frame that names your own
          file, and open its line and column before changing anything.
        </li>
        <li>
          <strong>Which components were rendering?</strong> If you have a component
          stack, name the failed component and walk up its parents.
        </li>
        <li>
          <strong>Is the build minified?</strong> A short code plus a decoder link means
          open the decoder page and load the source map; do not read the bundle frames.
        </li>
        <li>
          <strong>Where is the real evidence?</strong> A network failure needs the Network
          tab, a compile error needs the diagnostic line, a runtime error needs the Scope
          pane at the frame that threw.
        </li>
      </ul>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: reading the wrong line</h3>
      <p>
        Select &quot;Bad: wrong line&quot;. The viewer shows three of the same errors, each
        read the quick way: you start at the last line of the stack, or you take only the
        last line and stop. Every reading ends in a red &quot;Dead end&quot; box that names{' '}
        <code>react-dom_client.js</code> or the bundle file{' '}
        <code>index-Bq3xK2Za.js</code>, and beside it a green &quot;Right frame&quot; box names the frame that would have
        helped. That contrast is the lesson&apos;s wrong result: the bottom of a stack is
        the oldest call, usually the library that called your code, so it cannot show you
        the line to fix.
      </p>
      <h4>Dead end 1: the React error read from the bottom</h4>
      <p>
        The last line is <code>at beginWork (react-dom_client.js:6427:20)</code>.
        <code>beginWork</code> is React&apos;s own work loop: it renders many components
        and belongs to installed code, so there is nothing in that frame to change. The
        useful frame is higher up,{' '}
        <code>ProductCard at Shop.tsx:18:24</code>, the line that reads{' '}
        <code>product.name</code> when <code>product</code> is undefined.
      </p>
      <h4>Dead end 2: the minified error read as one last line</h4>
      <p>
        The last line is <code>at bc (index-Bq3xK2Za.js:1:36210)</code>. A
        production build has thrown the names away, so the frame says nothing about your
        file and the stack stays a wall of positions in one bundled file.
        The right first step is not a frame at all: open the decoder link{' '}
        <code>https://react.dev/errors/185</code> for the full message, then use source
        maps, if the build published them, so the bundle positions map to original files.
      </p>
      <h4>Dead end 3: the browser TypeError read from the bottom</h4>
      <p>
        The last line is{' '}
        <code>at dispatchEvent (react-dom_client.js:12549:29)</code>,
        React&apos;s event dispatch. Reading from there suggests the click system is
        broken, but the click was fine; the call that threw is{' '}
        <code>totalItems at cart.js:7:22</code>, the <code>for...of</code> over a value
        that was undefined.
      </p>
      <p>
        The Good variant reads the same errors top down: message first, then the first
        frame in your file, then the component stack when React has one, and the decoder
        page when the build is minified. The lesson is not that the bottom of a stack is
        never useful; it is that the bottom is the oldest call, so the first useful frame
        is near the top, and a minified stack needs decoding before it can be read at all.
      </p>
    </div>
  );
}

export const r09Lesson: Lesson = {
  id: 'r09',
  track: 'reading',
  lab: 'shop',
  title: 'Reading error messages and stack traces',
  plainGoal:
    'Read an error message and its stack trace by its parts - message, where, component stack, your first frame - so you find the line in your own code instead of a library internal.',
  variants: r09Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Console: the stack and the component name',
      steps: [
        'Read the first line as the message, then look at the frames under it. They are newest first, so the throwing frame is the first frame and the callers follow it.',
        'Stop at the first frame that names your own file. Click it to open the source, and read the line and column before touching anything.',
        'For a render error, read the line React prints after the error: it names the failed component. The full component stack, from that component up to the page, is info.componentStack in an error boundary (React 18 printed it in the Console).',
      ],
    },
    {
      tool: 'Sources with source maps',
      steps: [
        'Open the frame in Sources and look at the Scope pane: the values there are what the code actually saw when it threw.',
        'A production build maps back to original files only if it published source maps (in Vite, build.sourcemap); DevTools reads them by default, and you can then set a breakpoint in the original file.',
        'Turn on pausing on uncaught exceptions (and on caught ones if something catches the error) to stop at the throwing line, then read the values in Scope.',
      ],
    },
    {
      tool: 'The decoder page for minified errors',
      steps: [
        'Copy the short code from the minified message, such as #185, and open https://react.dev/errors/185 in a new tab.',
        'Read the full message and the cause the decoder page names; the link exists because the production build removed the long text to keep the bundle small.',
        'Return to the app with source maps available, so the frames name original files and lines, yours or React’s. If no source map is published, the decoder message is the evidence to start from.',
      ],
    },
  ],
  versions: {
    same: 'Reading an error is the same in React 18 and 19: the first line is the message, the frames below are the call stack, and the first frame that names your file is where to look. React 19 lets a root report errors through onCaughtError and onUncaughtError; lesson i10 covers error boundaries and that reporting. What the Console prints differs: React 18 logged the component list with the error, React 19 names the failed component and passes the list as info.componentStack. The decoder page and source maps work the same way for both versions.',
    source: [
      'https://react.dev/errors',
      'https://react.dev/reference/react-dom/client/createRoot',
    ],
  },
  review: [
    {
      snippet: `Uncaught TypeError: Cannot read properties of undefined (reading 'name')
    at ProductCard (Shop.tsx:18:24)
    at renderWithHooks (react-dom_client.js:4420:19)
    at beginWork (react-dom_client.js:6427:20)`,
      question: 'Which frame do you open first, and why?',
      choices: [
        'ProductCard at Shop.tsx:18:24: the first frame that names your own file, so it is the line to read',
        'beginWork in react-dom_client.js: the call that was running when the error happened',
        'renderWithHooks in react-dom_client.js: the nearest frame above your file, so React caused it',
      ],
      answer: 0,
      why: 'The stack is newest first. The first frame that names your own file is the line that threw in your code; the React frames below it only show how your code was reached, and editing them is not possible.',
    },
    {
      snippet: `Uncaught Error: Minified React error #185; visit https://react.dev/errors/185 for the full message or use the non-minified dev environment for full errors and additional helpful warnings.
    at yc (index-Bq3xK2Za.js:1:38412)`,
      question: 'What is the first useful step?',
      choices: [
        'Open https://react.dev/errors/185 to read the full message, then load the source map to find your own file',
        'Read the frame at index-Bq3xK2Za.js:1:38412 from the bottom up to find the component that failed',
        'Disable the production build and keep the minified message; the short code is enough to locate the line',
      ],
      answer: 0,
      why: 'A minified error replaces the message with a code, and its frames name a bundle rather than your files. The decoder page gives the message back; the source map is what turns the bundle frame into a line you can fix.',
    },
  ],
  learnMore: `I am learning React (reading level). Explain how to read an error message and a stack trace in a React project. I understand function components, props, state, effects, the browser Console and TypeScript errors.
1. Explain it in plain language first, then technically.
2. Show a good reading of a React, browser, network and TypeScript error, and 2 wrong readings, and what each wrong reading leads to.
3. Show how I would find the first frame in my own code with browser DevTools, and where source maps and the decoder page help.
4. Note anything that differs between React 18 and 19.
5. Give me a short stack trace to read with a hidden wrong first frame, and wait for my answer.`,
  concepts: ['data-flow', 'async-order'],
  pitfalls: ['stack-trace-reading'],
  // The two steps that matter when an error points into a library.
  troubleshooting: {
    describe:
      'Describe: write the first line of the message as a sentence ("reading name of undefined when the product is missing"), and note the screen, the action and the tool that printed it - Console, the TypeScript output or the Network tab.',
    locate:
      'Locate: find the first frame that names your own file and open its line and column. If you have a component stack, name the failed component there too; if the build is minified, find the decoder code (such as #185) and map the frame with source maps before you name a file.',
  },
};
