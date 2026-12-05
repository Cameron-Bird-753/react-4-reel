// Lesson r04: Security basics (docs/architecture/curriculum.md, Reading &
// Reviewing track; docs/architecture/lessons-m8-spec.md section r04). The demos
// live beside this file; the lesson text follows docs/architecture/
// lesson-spec.md sections 2, 5, 6, 10 and 11. The skill is reading a component
// for the places where outside data becomes code: HTML passed to the DOM, a URL
// put into href, and a secret written into code the browser downloads.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { r04Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A note from a stranger is paper with words on it. You can read it, but you do not
        let the paper decide what your house does. A web page has two ways to treat a note:
        as words to show, or as instructions to carry out. The first is safe. The second is
        how a stranger gets to act as if they were you.
      </p>
      <p>
        Most message text is safe because React shows it as words. It never becomes part of
        the page&apos;s structure. The trouble starts when code takes the words and asks the
        browser to treat them as page structure - tags, attributes, a link address - without
        looking at them first. A message can then carry a tiny instruction that runs when
        the page shows it.
      </p>
      <p>
        A different leak is quieter. An app sometimes needs a password-like key to talk to
        another service. If that key is written in the code that runs in the browser, anyone
        who opens the browser&apos;s tools can read it and use it as their own. The key has
        to sit on the server, which does the talking for the browser.
      </p>
      <p>
        The Good message shows text as text, makes a link only when its address starts with
        https:, and says the key is kept on the server. Each Bad variant does one of those
        three things wrong, and the demo shows what the browser got.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        React escapes a string child before it reaches the DOM, so a message containing
        markup is displayed as characters and not parsed. The escape hatch is{' '}
        <Term id="dangerously-set-inner-html">dangerouslySetInnerHTML</Term>: it hands its{' '}
        <code>__html</code> string to the DOM&apos;s <code>innerHTML</code>, and the browser
        parses it as HTML. Any element or attribute in that string is created, including an
        event handler. When the string comes from a user or an API, that is{' '}
        <Term id="xss">XSS</Term> (cross-site scripting): the attacker&apos;s markup runs in
        your page, with your page&apos;s access. The defence is to{' '}
        <Term id="sanitise">sanitise</Term> the HTML with a trusted sanitizer before it is
        passed, or render it as text and keep the markup out of the DOM.
      </p>
      <p>
        A URL from data is the same kind of border. An <code>href</code> value that starts
        with a <Term id="javascript-url">javascript:</Term> scheme is not a place to go; it
        is code the browser runs when the link is followed. React 19 replaces such an address
        with a throwing <code>javascript:</code> URL, so the message code does not run, but
        the component should still allow only the schemes it means to allow, such as{' '}
        <code>https:</code>. A link that only sometimes comes from data is easy to spot in
        code: the <code>href</code> is a variable rather than a literal.
      </p>
      <p>
        A <Term id="secret">secret</Term> in client code is readable because the client code
        is downloaded. The <Term id="bundle">bundle</Term> is the JavaScript file the build
        produces; every visitor receives it, so a constant or an{' '}
        <code>import.meta.env</code> value in it is public. Environment variables are not a
        hiding place: the build replaces them with their values at build time. Keep the key
        on the server and let the browser call your own endpoint, which adds the key to the
        request after the browser has sent it.
      </p>
      <h3>Checklist: questions to ask before outside data reaches the page</h3>
      <ul>
        <li>
          Where did this value come from: code we wrote, or a message, a form or an API
          response we do not control?
        </li>
        <li>
          Does any part of it become HTML (<code>dangerouslySetInnerHTML</code>) instead of a
          text child? If so, who sanitised it, and do we trust that sanitizer?
        </li>
        <li>
          Does it become a URL in <code>href</code> or <code>src</code>? Is the scheme
          checked, or can it be <code>javascript:</code> or something else?
        </li>
        <li>
          Is a key, token or password in the client code, a constant or{' '}
          <code>import.meta.env</code>? Anything in the bundle is readable.
        </li>
        <li>
          In a link, is the address built from data? If so, is the code that builds it
          checking the protocol before the link is rendered?
        </li>
      </ul>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: inner HTML</h3>
      <p>
        Select &quot;Bad: inner HTML&quot;. One message stops being text and becomes a real
        image element; the status line under the list says{' '}
        <q>An element with an onerror handler was inserted: in a browser, code from the
        message would run.</q>{' '}
        The DOM panel shows the <code>img</code> node that the message text became.
      </p>
      <p>
        Why: the component passes the message text to{' '}
        <code>dangerouslySetInnerHTML</code>. The browser parses the string as HTML, so the{' '}
        <code>&lt;img&gt;</code> and its <code>onerror</code> attribute are created. The
        handler body in the fixture is empty, so this lesson never runs code from data; a
        real message would not need to be empty, and the handler would run when the image
        failed to load. Rendering the message as a text child, as the Good variant does,
        keeps it words.
      </p>

      <h3>Bad: javascript: URL</h3>
      <p>
        Select &quot;Bad: javascript: URL&quot;. The link looks ordinary, and the line under
        it shows the <code>href</code> the DOM received: a <code>javascript:</code> URL that
        throws an error instead of going anywhere. The message supplied that address, and
        the component put it straight into <code>href</code>.
      </p>
      <p>
        Why: a <code>javascript:</code> address is code in the place where the browser
        expects a destination. React 19 replaces such an address with a throwing one before
        it reaches the DOM, which is what this demo sees; without that guard, following the
        link would run the message&apos;s code. The component should still check the scheme
        itself and make a link only for <code>https:</code> addresses, like the Good
        variant&apos;s <code>MessageLink</code>.
      </p>

      <h3>Bad: secret in the bundle</h3>
      <p>
        Select &quot;Bad: secret in bundle&quot;. The box &quot;What anyone can read in the
        bundle&quot; shows client code with the fake key{' '}
        <code>DEMO-KEY-not-real-0000</code> in it. The key is invented for the lesson and
        cannot call anything; the point is that the same code, with a real key, would be
        readable in DevTools &gt; Sources and in the downloaded file.
      </p>
      <p>
        Why: client code is public. A constant or an <code>import.meta.env</code> value is
        written into the bundle at build time, so hiding it behind a variable name does not
        hide the value. The key belongs on the server: the browser calls your endpoint, and
        the server adds the key to the outgoing request.
      </p>
    </div>
  );
}

export const r04Lesson: Lesson = {
  id: 'r04',
  track: 'reading',
  lab: 'chat',
  title: 'Security basics',
  plainGoal:
    'Read a component for the places where outside data becomes code or a leaked secret: HTML passed to the DOM, a URL put into a link, and a key written into the client bundle.',
  variants: r04Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Search the source for dangerouslySetInnerHTML',
      steps: [
        'Search the code for "dangerouslySetInnerHTML": each use is a place where a string becomes HTML.',
        'For each one, follow the __html value back to where it is built: if it can contain text from a user, a message or an API, it is the border to check.',
        'Read whether a sanitizer runs on the string before the attribute; if the string is only ever code the app built, the risk is smaller, but name who owns that string.',
      ],
    },
    {
      tool: 'Search for href={ with data',
      steps: [
        'Search for "href={" and read every value that is not a literal address.',
        'Follow the variable to its source: a URL from data can carry a javascript: scheme.',
        'Check the code that builds the link: a condition that allows only https: (like the Good variant) is the fix; a bare href={dataUrl} is not.',
      ],
    },
    {
      tool: 'Search client code for import.meta.env',
      steps: [
        'Search the client code for "import.meta.env" and read the names it exposes.',
        'Vite replaces each VITE_ value with its text at build time, so treat every one as public; a key named here is in the bundle.',
        'Move the key to the server and call your own endpoint instead; the browser should never receive it.',
      ],
    },
    {
      tool: 'DevTools > Sources (search the bundle)',
      steps: [
        'Open DevTools > Sources, load the built app, and search all files for a distinctive part of the key, such as the start of its text.',
        'In the demo, search for "DEMO-KEY-not-real-0000": the Bad secret variant shows where such a string is written in client code.',
        'If the search finds it, the key is public: rotate it and move the call to the server.',
      ],
    },
  ],
  versions: {
    same: 'Escaping text children and passing raw HTML through dangerouslySetInnerHTML behave the same in React 18 and 19: a string child is displayed as text, and __html goes to the DOM innerHTML unchecked. react.dev warns that untrusted HTML used this way risks an XSS vulnerability, and recommends that only trusted, sanitised HTML reaches dangerouslySetInnerHTML. A secret written in client code is readable in the bundle in both versions. For a javascript: URL in href, this lesson reports only what its Bad variant and test see in React 19: the rendered href is replaced with a throwing javascript: URL, so clicking it cannot run the message code.',
    source:
      'https://react.dev/reference/react-dom/components/common#dangerously-setting-the-inner-html',
  },
  review: [
    {
      snippet: `function Message({ text }: { text: string }) {
  return <p dangerouslySetInnerHTML={{ __html: text }} />;
}`,
      question:
        'A message from another user can contain <img src="x" onerror="...">. Why is this component unsafe, and what is the safe version?',
      choices: [
        'dangerouslySetInnerHTML makes the browser parse the message as HTML, so the img and its onerror attribute are created; render the message as a text child instead ({text})',
        'The text prop should be typed any so React does not check it',
        'The p element is not allowed to contain an image',
      ],
      answer: 0,
      why: 'A string child is escaped by React, so the characters stay visible text. dangerouslySetInnerHTML passes the string to innerHTML, and the browser builds elements from it; with a real handler, code in the message runs in the page.',
    },
    {
      snippet: `const KEY = import.meta.env.VITE_MESSAGES_KEY;

fetch('/api/messages', {
  headers: { Authorization: \`Bearer \${KEY}\` },
});`,
      question:
        'The key is in a VITE_ environment variable, but a visitor can still read it. Why?',
      choices: [
        'The build writes the VITE_ value into the client bundle, so the browser receives the key; keep it on the server and call your own endpoint instead',
        'VITE_ values are encrypted until the browser uses them',
        'The fetch call sends the key before the page loads, so it is not in the bundle',
      ],
      answer: 0,
      why: 'Vite inlines import.meta.env values at build time, so a VITE_ key is plain text in the downloaded bundle. The browser cannot keep a secret: the server must hold the key and add it to the request.',
    },
  ],
  learnMore: `I am learning React (reading level). Explain security basics for React readers: XSS and dangerouslySetInnerHTML, javascript: URLs in href, and secrets in a frontend bundle. I understand function components, props, state and rendering text or HTML.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['data-flow'],
  pitfalls: ['script-runs-from-user-text', 'secret-visible-in-browser'],
  // Only the two steps the lesson section names: describe what the browser got,
  // then prevent it at the border where the data enters the page.
  troubleshooting: {
    describe:
      'Expected: a message is shown word for word. Actual: in Bad inner HTML the text becomes an element and the status line reports an inserted onerror handler; in Bad javascript: URL the rendered href is a javascript: URL that throws; in Bad secret in bundle the fake key is visible in the bundle box. Reproduce each by switching to its variant and reading the line or box under the demo.',
    prevent:
      'Render message text as a React child, because React escapes it. Allow only https: addresses in a link, as MessageLink does. If HTML really must be rendered, sanitise it with a trusted sanitizer before dangerouslySetInnerHTML. Keep keys on the server and call your own endpoint, never import.meta.env secrets in client code. Add a test that a message containing markup stays text, and one that a javascript: URL never becomes a link.',
  },
};
