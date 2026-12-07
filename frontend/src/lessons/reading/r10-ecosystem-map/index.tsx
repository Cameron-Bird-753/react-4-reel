// Lesson r10: The ecosystem map
// (docs/architecture/curriculum.md, Reading & Reviewing track;
// docs/architecture/lessons-m11-spec.md section r10). Step 1 registers the demo
// lesson so the page and the registry build; step 2 fills the lesson text in
// the sections lesson-spec.md asks for.
import type { Lesson } from '../../../engine/types';
import { r10Variants } from './variants';

function Plain() {
  return (
    <p>
      A code base is a map of names: a build tool, a framework, a router, a state library, a
      fetching library. Each name is a kind of job, and the files, folders and imports tell you
      which kind you are looking at.
    </p>
  );
}

function Technical() {
  return (
    <p>
      Read the ecosystem from the outside in: the build tool, the framework and its server
      rendering, hydration, server components, the router, the state library and the fetching
      library. A hydration mismatch means the server HTML and the first client render produced
      different text.
    </p>
  );
}

function WhatBreaks() {
  return (
    <p>
      The Bad variant simulates a hydration mismatch: a component reads the clock while it
      renders, so the server text says 09:00 and the client text says 09:01, and React warns
      about the two texts.
    </p>
  );
}

export const r10Lesson: Lesson = {
  id: 'r10',
  track: 'reading',
  lab: 'none',
  title: 'The ecosystem map',
  plainGoal:
    'Read the names of the packages and folders around React as kinds of job - build tool, framework, router, state library, fetching library - and recognise a hydration mismatch by the server and client text.',
  variants: r10Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Imports and folder names',
      steps: [
        'Read package.json and the config files at the root to find the build tool and the framework.',
        'Read the folder names and the entry files to find routing, server rendering and server components.',
        'Read the imports in the components to find the router, the state library and the fetching library.',
      ],
    },
    {
      tool: 'The hydration warning in the Console',
      steps: [
        'Read the warning from the top: it names the server text and the client text that did not match.',
        'Find the component in the component stack, then look for a value read during render that depends on where or when it runs.',
        'Compare the value the server sent with the value the first client render calculated before changing the code.',
      ],
    },
  ],
  versions: {
    same: 'Reading a code base is the same in React 18 and 19: the names around React still mean a build tool, a framework, a router, a state library or a fetching library, and a hydration warning still compares the server HTML with the first client render.',
    source: 'https://react.dev/reference/react-dom/client/hydrateRoot',
  },
  review: [
    {
      snippet: `function OrderTime() {
  return <p>Last order: {new Date().toLocaleTimeString()}</p>;
}`,
      question: 'Why can this component cause a hydration warning, and what is the fix?',
      choices: [
        'It reads the clock during render, so the server and the browser calculate different times; pass the time in as a prop or read it in an effect after hydration',
        'It is fine: React compares the two texts and picks the client one, so the warning is only noise',
        'It needs a key on the paragraph, so React can tell the server text and the client text apart',
      ],
      answer: 0,
      why: 'The value depends on when the render runs, so the server HTML and the first client render disagree. The first client render has to match the server: pass the time in, or set it in an effect after hydration.',
    },
  ],
  learnMore: `I am learning React (reading level). Explain the ecosystem around a React code base: build tools, frameworks, routing, server rendering, hydration, server components, state libraries and fetching libraries. I understand function components, props, state, effects and the idea of rendering to HTML.
1. Explain it in plain language first, then technically.
2. Show a good example of each kind and 2 common reading mistakes, and what each mistake leads to.
3. Show how I would spot each kind from imports and folder names, and how I would read a hydration warning in the Console.
4. Note anything that differs between React 18 and 19.
5. Give me a short component to review with a hidden hydration mismatch, and wait for my answer.`,
  concepts: ['pure-render', 'effects-sync'],
  pitfalls: ['hydration-mismatch'],
};
