// Lesson b01: how to read this app and read code (docs/architecture/curriculum.md,
// beginner track, no lab; docs/architecture/lesson-spec.md sections 1, 2 and 5).
// The demos live beside this file; `variants.ts` collects them so the
// "Cannot read properties of undefined" Field Guide entry shows the same Good
// and Bad code.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { b01Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        This page is a workshop for one small piece of code. On the left you see the
        code, read-only: you can select and scroll it, but you cannot type in it. The
        switch above the code has two versions, Good and Bad. Apart from the comment at
        the top, they differ in one line, and on the Bad version the &quot;Diff vs
        Good&quot; button marks the lines that differ.
      </p>
      <p>
        On the right is the live demo: the component itself, running, with its own
        buttons. Below the demo are three tabs. DOM shows the page elements the demo
        produced. Timeline lists what React did, in the order it did it. State &amp;
        leaks shows the values the component remembers and anything it left running.
        Under all of that are seven sections: Plain, Technical, What breaks &amp; why,
        How to spot it, React 18 vs 19, Code review and Want to know more? You are
        reading Plain now.
      </p>
      <p>
        The Good file is 32 lines. Read it from the top down, in one pass.
      </p>
      <p>
        Line 7 is an import: it takes <code>useState</code>, a small tool that lets a
        component remember a value between clicks, from a module, which is another file
        full of code. Line 9 defines a saved profile as JSON, a short text format for
        data.
      </p>
      <p>
        Lines 11 to 15 are a helper function: a named block of code with one job. The
        helper parses the saved text with <code>JSON.parse</code>, which turns the text
        into an object whose parts are called properties. It reads the{' '}
        <code>name</code> property and returns a greeting sentence. A function returns
        when it gives a result back to whoever called it.
      </p>
      <p>
        Lines 17 to 32 are the component function <code>Greeting</code>. A component is
        a function that returns what should appear on screen. It uses state to remember
        the current greeting. Line 20 is the click handler: clicking the button runs
        it, it calls the helper, and it hands the result to <code>setGreeting</code>,
        the function that changes the remembered greeting.
      </p>
      <p>
        Line 24 is the return. It returns JSX, which looks like HTML inside JavaScript
        but produces React elements. Everything visible in the demo comes from this
        return: a paragraph and a button.
      </p>
      <p>
        The Bad file is the same file with one difference inside the helper: it reads{' '}
        <code>data.nmae</code> instead of <code>data.name</code>, then calls{' '}
        <code>.trim()</code> on the result. Nothing checks the key name, because{' '}
        <code>JSON.parse</code> gives back a value with no known shape, so lint and the
        type check are happy. At runtime <code>data.nmae</code> is undefined: that
        property does not exist. Calling a string method on undefined stops the function
        with a TypeError before <code>setGreeting</code> runs, so the greeting on screen
        stays the same. The red Console message and its file:line link are what the next
        sections teach you to read.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        The Good file is one <Term id="module">module</Term>. Its first line is an{' '}
        <Term id="import">import</Term> of <code>useState</code> from{' '}
        <code>@lab/react</code> (the code viewer shows the same import as{' '}
        <code>react</code>); an import binds a name that another module exports. The
        file itself has one <Term id="export">export</Term>: the component. Both the
        component and the helper are <Term id="function">function</Term> declarations;
        the helper returns a template string, and the component&apos;s{' '}
        <Term id="return">return</Term> is <Term id="jsx">JSX</Term>, which React turns
        into elements.
      </p>
      <p>
        Inside <code>greetingFromSavedProfile</code>, <code>JSON.parse</code> returns{' '}
        <code>any</code>: TypeScript knows nothing about the shape, so{' '}
        <code>data.name</code> is accepted. The component remembers the greeting with{' '}
        <code>useState</code>; the click handler calls the helper and passes the result
        to <code>setGreeting</code>.
      </p>
      <p>
        In the Bad file, <code>data.nmae</code> is <Term id="undefined">undefined</Term>:
        the property is missing. The string method after it is a property read on
        undefined, so the call throws a <Term id="typeerror">TypeError</Term>. The
        browser reports it in the Console with a{' '}
        <Term id="stack-trace">stack trace</Term>, whose first frame names the Bad file
        and the line that threw. Because the throw happens before{' '}
        <code>setGreeting</code>, the rendered greeting does not change.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: typo in the key</h3>
      <p>
        Click &quot;Load saved name&quot; on the Bad variant. The greeting stays
        &quot;No saved name yet. Click the button.&quot; and the Console prints a red
        line: <code>Uncaught TypeError: Cannot read properties of undefined (reading
        &apos;trim&apos;)</code>. The page itself keeps working; the click just does
        nothing visible.
      </p>
      <p>
        Why: the helper reads <code>data.nmae</code>, but the saved profile has a{' '}
        <code>name</code> property. So <code>data.nmae</code> is undefined, and{' '}
        <code>.trim()</code> is called on it. The function throws at that line, so{' '}
        <code>setGreeting</code> never runs and the greeting never changes.
      </p>
      <p>
        Notice what the message names: <code>trim</code>, the method that was called on
        undefined, not <code>nmae</code>, the key that is misspelled. The file:line link
        at the end of the message opens the exact line in Sources.
      </p>
    </div>
  );
}

export const b01Lesson: Lesson = {
  id: 'b01',
  track: 'beginner',
  lab: 'none',
  title: 'How to read this app and read code',
  plainGoal:
    'Tour the lesson page, read one small file top to bottom, and follow the red Console message a typo raises.',
  variants: b01Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Console',
      steps: [
        'Open the browser DevTools and select the Console tab.',
        'Click "Load saved name" on the Bad variant: the first line of the red message reads "Uncaught TypeError: Cannot read properties of undefined (reading \'trim\')".',
        'The message names the string method that was called on undefined, not the misspelled key.',
        'Click the file:line link at the right end of the message; the Sources panel opens the Bad file on the line that threw.',
      ],
    },
    {
      tool: 'Sources',
      steps: [
        'Read the opened line from left to right: data.nmae is the key that does not exist, and .trim() is the call that uses it.',
        'Compare the same line in the Good variant (the Diff vs Good button marks it): there the key is data.name.',
      ],
    },
  ],
  versions: {
    same: 'Nothing in this lesson differs between React 18 and 19: in both versions a component is a function that returns JSX, and an error thrown in an event handler reaches the browser Console with the same stack trace.',
    source: 'https://react.dev/learn/your-first-component',
  },
  review: [
    {
      snippet: `const data = JSON.parse('{"name":"Team Lead"}');
const label = data.nmae.trim();`,
      question:
        "The Console says Cannot read properties of undefined (reading 'trim'). What is the smallest fix?",
      choices: [
        'Rename nmae to name, so the key that is read exists',
        'Wrap the whole click handler in try/catch',
        'Change trim() to toUpperCase()',
      ],
      answer: 0,
      why: 'The property name and the string method are separate: nmae is a typo, so data.nmae is undefined and trim() is called on undefined. Fixing the key removes the undefined before the method runs; the other choices hide or move the error.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain how to read a small component file top to bottom and how to read a TypeError in the browser Console. I understand HTML, functions and modules.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: [],
  pitfalls: ['cannot-read-properties-of-undefined'],
  troubleshooting: {
    describe:
      'Expected: clicking "Load saved name" shows the greeting. Actual: the greeting stays "No saved name yet. Click the button." and a red message appears in the Console.',
    locate:
      'The Greeting component in the demo; the greeting paragraph is the element that did not change.',
    inspect:
      'Read the red message: it names the method (trim) that was called on undefined. Read the file:line link: it points into the Bad file at the line with data.nmae.trim().',
    hypothesis:
      'The key read from the parsed data is misspelled, so the value is undefined before the method runs. Rename nmae to name and click again.',
    prevent:
      'Give the parsed data a type, so TypeScript reports data.nmae before the app runs; a typed model for API and saved data comes in b08.',
  },
};
