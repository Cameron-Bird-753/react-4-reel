// Lesson r10: The ecosystem map
// (docs/architecture/curriculum.md, Reading & Reviewing track;
// docs/architecture/lessons-m11-spec.md section r10). The demos live beside
// this file; the lesson text follows docs/architecture/lesson-spec.md sections
// 2, 5, 6, 10 and 11. The skill is reading the names around React - build tool,
// framework, router, server rendering, hydration, server components, state and
// fetching libraries - as kinds of job, so a code base stops being a list of
// unfamiliar packages and becomes a map.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { r10Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A town map labels what each building is for: the bakery, the library, the water
        tower. You do not have to walk into every building to know what happens there;
        the label, the sign and the shape of the roof are enough. A code base works like
        that map. The names you meet are not random: each one is a kind of job, and the
        files, folder names and imports are the sign on the building.
      </p>
      <p>
        The first sign is <code>package.json</code> and the config file next to it: they
        name the tool that turns the source files into files the browser can load, and
        the commands that start it. A folder of pages, or a config file that lists
        addresses, is the part that decides which page shows for a web address. A folder
        called <code>server</code>, or a package that builds the page before the browser
        gets it, means some of the page is prepared on a computer before it travels.
        A file that creates one shared store, or one shared cache, and the hooks the
        components import from it, tells you where shared data lives.
      </p>
      <p>
        One sign is worth a second look. When a page is prepared on a computer first, the
        browser receives the finished text and then React takes over that text. Taking
        over means React repeats the same calculation in the browser and attaches the
        click handlers. The two versions of the page must say the same thing. If the
        component read a clock while it calculated, the prepared text and the browser
        text differ, and React warns about it. That is a hydration mismatch: the page
        flickers or changes a moment after it appears.
      </p>
      <p>
        The Good demo is the map: pick a kind of package or folder and read one plain
        sentence about its job, then the files, folders and imports that tell you it is
        there. The Bad demo shows the second sign: the same component prepared on a
        server at 09:00 and rendered in the browser at 09:01, the two texts side by side,
        and the warning React prints about the difference.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        A React app contains React plus a set of surrounding kinds. The build tool and
        dev server read the scripts in <code>package.json</code> and a config file with
        plugin imports, transform TypeScript and JSX into browser files, serve them with
        a reload during development, and write an output folder for production. Reading
        that config first answers &quot;how does this code become a page?&quot; before
        any component matters.
      </p>
      <p>
        A <Term id="framework">framework</Term> wraps React with its own entry point,
        routing and server rendering, so a <code>pages/</code> or <code>app/</code>{' '}
        folder becomes routes and the project has a server entry as well as a browser
        entry. A <Term id="router">router</Term> maps a URL to a route and swaps the
        page without a full reload: a framework supplies its own, or the app imports a
        router library and builds a routes array. <Term id="server-rendering">Server
        rendering</Term> runs the same components in a server environment with React&apos;s
        server renderer and sends the finished HTML in the response, so the page paints
        before the JavaScript arrives.
      </p>
      <p>
        <Term id="hydration">Hydration</Term> is the browser side of that: React&apos;s
        first render takes over the server HTML, reuses its DOM nodes and attaches event
        handlers. The first client render must produce the same output as the server
        render. It will not if the component reads variable input during render -{' '}
        <code>Date.now()</code>, <code>new Date()</code>, <code>Math.random()</code>, a
        browser-only check such as <code>typeof window !== &apos;undefined&apos;</code>,
        a <code>localStorage</code> read or a locale-dependent format. React compares
        the text and warns; its development message shows the client text (marked +)
        and the server text (marked -), and React regenerates the tree on the client. Passing the value in as a
        prop or setting it in an effect after hydration makes the first client render
        match; <code>suppressHydrationWarning</code> hides the warning without making
        the texts agree.
      </p>
      <p>
        <Term id="server-components">Server Components</Term> go one step further: the
        component runs only on the server and the browser receives its output, not its
        code. A <code>&apos;use client&apos;</code> directive at the top of a file marks
        the boundary where browser code starts; components on the server side can be
        async and read data directly, but cannot use client hooks. A state library keeps
        shared data outside the component tree in one store, and a fetching library
        adds a client that caches, retries and deduplicates requests; both are spotted
        by the file that creates the store or cache and by the hooks the components
        import.
      </p>
      <h3>Checklist: questions to ask of a code base</h3>
      <ul>
        <li>
          <strong>How does the code become a page?</strong> Read the scripts in{' '}
          <code>package.json</code>, the config file at the root and the output folder
          it writes.
        </li>
        <li>
          <strong>Who owns routing?</strong> Look for a pages or app folder, a routes
          array, and the link or navigate helpers the pages use.
        </li>
        <li>
          <strong>Is anything rendered on a server?</strong> Look for a server entry, a
          server renderer import, a hydration call in the browser entry, and a script
          tag that starts the app.
        </li>
        <li>
          <strong>Are there Server Components?</strong> Look for <code>&apos;use
          client&apos;</code> directives, async components that read data, and the
          framework folder that marks server files.
        </li>
        <li>
          <strong>Where do shared state and data come from?</strong> Find the file that
          creates the store or cache once, the providers near the root, and the hooks
          the components call.
        </li>
        <li>
          <strong>Do the server and client first renders agree?</strong> Read the
          hydration warning: it shows both texts and the components around them.
        </li>
      </ul>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: a hydration mismatch</h3>
      <p>
        Select &quot;Bad: hydration mismatch&quot;. The viewer shows the same component
        rendered twice: the server HTML says <code>Last order: 7 Dec 2026, 09:00</code>{' '}
        and the client render says <code>Last order: 7 Dec 2026, 09:01</code>, with a
        line under them stating that the two texts differ. Below that, the
        &quot;What React prints&quot; box shows the development warning: it starts
        &quot;Hydration failed because the server rendered text didn&apos;t match the
        client&quot; and lists variable input such as <code>Date.now()</code> or{' '}
        <code>Math.random()</code> among the causes. That is the lesson&apos;s wrong
        result: the page the user gets does not agree with the page the server sent.
      </p>
      <p>
        The cause is in the component: it reads the clock while it renders. A render is
        supposed to be a calculation from props and state, and the same calculation on a
        server at 09:00 and in a browser at 09:01 gives different text. React compares
        the two during hydration; when they differ it warns and regenerates the tree on
        the client, so the user sees the server text for a moment and then a change or a
        flicker. The demo does not do real server rendering; it shows the two renders
        and the warning, which is the same comparison React makes.
      </p>
      <p>
        The fix is to make the first client render match the server: pass the time in as
        a prop, or read it in an effect after hydration so the first render still shows
        the server value. Hiding the warning with{' '}
        <code>suppressHydrationWarning</code> only silences the message: React will not
        patch the mismatched text, so the page keeps showing the server&apos;s value while
        the component believes it rendered the client one.
      </p>
    </div>
  );
}

export const r10Lesson: Lesson = {
  id: 'r10',
  track: 'reading',
  lab: 'none',
  title: 'The ecosystem map',
  plainGoal:
    'Read the packages and folders around React as kinds of job - build tool, framework, router, server rendering, hydration, Server Components, state and fetching libraries - and recognise a hydration mismatch by the server and client text.',
  variants: r10Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Imports and folder names',
      steps: [
        'Read package.json and the config file at the root: the scripts, the plugin imports and the output folder name the build tool and the dev server, which answer how the code becomes a page.',
        'Read the folder names and entry files: a pages or app folder, a routes array and a server entry name the routing and server side; a store or cache file and the providers around the root name the state and fetching libraries.',
        'Read the imports inside the components: a link or navigate helper means a router, a selector or store hook means a state library, and a hook that wraps a request with loading and error means a fetching library. Name the kind, not the product.',
      ],
    },
    {
      tool: 'The hydration warning in the Console',
      steps: [
        'Read the message from the top: the first line says the server and client renders did not match, and the diff at the end shows the client text (marked +) and the server text (marked -).',
        'Find the component in the tree shown around that diff, then look in that component for a value read during render that depends on when or where it runs: a clock, a random number, window, localStorage or a locale format.',
        'Compare the server value with the client value before editing. The fix makes the first client render equal to the server render: pass the value in, or set it in an effect after hydration; do not silence the warning.',
      ],
    },
  ],
  versions: {
    same: 'React itself is the UI library in both versions; the build tool, framework, router, state library and fetching library are separate kinds around it, so reading a code base means separating React from those kinds. Hydration is also the same: the first client render must match the server HTML, and a mismatch still warns. In both versions a root can report recoverable errors such as a hydration mismatch through onRecoverableError; React 19 adds the + and - diff to the message.',
    changed: {
      r18: 'React 18 has no stable Server Components API in React itself: the pattern existed in preview packages, so a stable app either used a framework’s own implementation or did not have Server Components.',
      r19: 'React 19 makes Server Components and Server Functions (the feature formerly called Server Actions) stable in React itself. A framework or bundler is still needed to build and run the server parts, and a \u2018use client\u2019 directive marks where the browser code starts.',
      note: 'The difference is what React itself ships, not what a code base looks like: both versions can have a build tool, a framework, routing, server rendering through react-dom/server and hydration. Read the React version in package.json before assuming Server Components can be used.',
    },
    newIn19: true,
    source: [
      'https://react.dev/reference/rsc/server-components',
      'https://react.dev/reference/rsc/server-functions',
      'https://react.dev/reference/react-dom/client/hydrateRoot',
    ],
  },
  review: [
    {
      snippet: `function OrderTime() {
  return <p>Last order: {new Date().toLocaleTimeString()}</p>;
}`,
      question:
        'This component is rendered on the server and then hydrated in the browser. Why can it cause a hydration warning, and what is the fix?',
      choices: [
        'It reads the clock during render, so the server and the browser calculate different times; pass the time in as a prop, or read it in an effect after hydration so the first render matches',
        'Nothing is wrong: React compares the two texts and keeps the client one, so the warning is only noise',
        'It only needs suppressHydrationWarning on the paragraph, which makes the server and client texts agree',
      ],
      answer: 0,
      why: 'The rendered value depends on when the render runs, so the server HTML and the first client render disagree. React warns and regenerates the tree on the client. The first client render must match the server, so the time has to be passed in or set after hydration; suppressing the warning hides the message but not the mismatch.',
    },
    {
      snippet: `function Layout() {
  const wide = typeof window !== 'undefined' && window.innerWidth > 800;
  return <p>{wide ? 'Wide layout' : 'Narrow layout'}</p>;
}`,
      question:
        'The server sends "Narrow layout". What does the browser render first, and why is that a bug?',
      choices: [
        'The browser renders "Wide layout" when the window is wide, because window exists there; the first client render differs from the server text, so React warns and the layout changes after hydration',
        'The browser renders "Narrow layout" too, because typeof window is always undefined in a component',
        'The bug is only that window.innerWidth is a number; wrapping it in String() removes the hydration warning',
      ],
      answer: 0,
      why: 'window exists in the browser but not on the server, so the same component calculates different text in the two environments. That is exactly the server/client branch React lists as a hydration cause: the first client render must match the server, so the check belongs in an effect after hydration or the width must come from a stable value.',
    },
  ],
  learnMore: `I am learning React (reading level). Explain the ecosystem around a React code base: build tools and dev servers, frameworks with routing and server rendering, hydration and hydration mismatch, React Server Components in React 19, routers, state libraries and fetching libraries. I understand function components, props, state, effects, JSX and the idea that a page can be rendered to HTML.
1. Explain it in plain language first, then technically.
2. Show a good example of each kind and 2 common reading mistakes, and what each mistake leads to.
3. Show how I would spot each kind from imports and folder names, and how I would read a hydration warning in the Console.
4. Note anything that differs between React 18 and 19.
5. Give me a short component to review with a hidden hydration mismatch, and wait for my answer.`,
  concepts: ['pure-render', 'effects-sync'],
  pitfalls: ['hydration-mismatch'],
  // The two steps that matter when the server text and the client text disagree.
  troubleshooting: {
    describe:
      'Describe: write what the user sees as a sentence ("the page shows a time, then changes a moment after it appears") and note the two texts the Console warning names, the URL that was server-rendered, and the action that started the render.',
    locate:
      'Locate: find the component in the tree the hydration message shows, then compare the server text and the client text it shows. In that component, look for a value read during render that depends on the environment: a clock, a random number, window, localStorage or a locale-dependent format.',
  },
};
