// Lesson r10, Good variant: a clickable map of the kinds of package and folder
// a React code base may contain (docs/architecture/lessons-m11-spec.md section
// r10). Each node has one plain sentence and the files, folder names and
// imports that let a reader spot it. No product names: the lesson describes
// kinds ("a build tool", "a server-rendering framework"). Typed TypeScript:
// typed props and state, no `any`.
import { useState } from '@lab/react';
import type { CSSProperties } from 'react';

type EcosystemLayer = 'tools' | 'server' | 'browser';

export type EcosystemNode = {
  id: string;
  title: string;
  layer: EcosystemLayer;
  plain: string;
  spotIt: string[];
};

export const ECOSYSTEM_LAYERS: { id: EcosystemLayer; title: string }[] = [
  { id: 'tools', title: 'The tools around the app' },
  { id: 'server', title: 'What a server can add' },
  { id: 'browser', title: 'What runs in the browser' },
];

export const ECOSYSTEM_NODES: EcosystemNode[] = [
  {
    id: 'build',
    title: 'Build tool and dev server',
    layer: 'tools',
    plain:
      'Turns the source files into the files a browser can load, and serves them with a reload while you develop.',
    spotIt: [
      'A config file at the project root with plugin imports, and the tool in package.json.',
      'Scripts in package.json such as dev, build and preview.',
      'An output folder the tool generates, such as dist/ or build/, often listed in .gitignore.',
    ],
  },
  {
    id: 'framework',
    title: 'Framework',
    layer: 'server',
    plain:
      'A package that wraps React with its own entry point, routing and server rendering, so the app has pages and a server.',
    spotIt: [
      'A framework package in package.json and its own config file at the root.',
      'A pages/ or app/ folder whose files become routes.',
      'A server entry file that renders the pages before they reach the browser.',
    ],
  },
  {
    id: 'server-rendering',
    title: 'Server rendering',
    layer: 'server',
    plain:
      'Builds the page as HTML on a server, so the browser can paint it before the JavaScript arrives.',
    spotIt: [
      "A server entry that imports React's server renderer from react-dom/server.",
      'A server/ folder, or a framework setting that switches rendering on the server.',
      'The same component rendered for a request, with its HTML sent in the response.',
    ],
  },
  {
    id: 'server-components',
    title: 'React Server Components (19)',
    layer: 'server',
    plain:
      'Components that run only on the server: the browser receives their output, not their code.',
    spotIt: [
      "A 'use client' directive at the top of a file, which marks where the browser code starts.",
      'async function components that read data directly, in a framework that supports them.',
      'A framework folder or package that marks which files run on the server.',
    ],
  },
  {
    id: 'hydration',
    title: 'Hydration',
    layer: 'browser',
    plain:
      "React's first render in the browser takes over the HTML the server sent, so the page becomes interactive without being rebuilt.",
    spotIt: [
      'A hydrateRoot call in the browser entry, usually inside a framework.',
      'A script tag at the end of the server HTML that starts the app.',
      'A React warning about server and client text that do not match.',
    ],
  },
  {
    id: 'router',
    title: 'Router',
    layer: 'browser',
    plain:
      'Decides which page shows for a URL and swaps it without a full page reload.',
    spotIt: [
      'A routes array or a router file at the app root.',
      'Imports of a routing package in package.json and in the entry file.',
      'A link component or a navigate hook used instead of an anchor for internal pages.',
    ],
  },
  {
    id: 'state',
    title: 'State library',
    layer: 'browser',
    plain:
      'Keeps shared data outside the component tree, so many components read and update the same copy.',
    spotIt: [
      'A store file that creates the store once, at module level, and exports it.',
      'Provider components near the root of the tree.',
      'Hooks that read one slice of the store, used in many components.',
    ],
  },
  {
    id: 'fetching',
    title: 'Fetching library',
    layer: 'browser',
    plain:
      'Fetches and caches data for you: it retries, deduplicates and keeps the same request from running twice.',
    spotIt: [
      'A client or cache created once in the entry file.',
      'Hooks that wrap a request and return loading, error and data.',
      'Config for cache time and retries, near that client.',
    ],
  },
];

const MAP_STYLE: CSSProperties = {
  display: 'grid',
  gap: '0.75rem',
};

const LAYER_STYLE: CSSProperties = {
  border: '1px solid #d1d5db',
  padding: '0.6rem 0.75rem',
  background: '#f9fafb',
};

const NODE_ROW_STYLE: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '0.4rem',
  margin: '0.4rem 0 0',
  padding: 0,
  listStyle: 'none',
};

const NODE_BUTTON_STYLE: CSSProperties = {
  padding: '0.4rem 0.6rem',
  border: '1px solid #9ca3af',
  background: '#ffffff',
  cursor: 'pointer',
  textAlign: 'left',
};

const DETAIL_STYLE: CSSProperties = {
  marginTop: '0.75rem',
  padding: '0.6rem 0.75rem',
  border: '2px solid #2563eb',
  background: '#eff6ff',
};

const SELECTED_BUTTON_STYLE: CSSProperties = {
  ...NODE_BUTTON_STYLE,
  border: '2px solid #2563eb',
  background: '#dbeafe',
};

export function EcosystemMap() {
  const [activeId, setActiveId] = useState(ECOSYSTEM_NODES[0].id);

  const active: EcosystemNode =
    ECOSYSTEM_NODES.find((node) => node.id === activeId) ?? ECOSYSTEM_NODES[0];

  return (
    <div>
      <h2>The ecosystem map</h2>
      <p>
        A React code base contains React plus other kinds of package and folder. Pick a node
        on the map and read one plain sentence about its job, then the files, folder names and
        imports that tell you it is there.
      </p>

      <section aria-label="Ecosystem map">
        <div style={MAP_STYLE}>
          {ECOSYSTEM_LAYERS.map((layer) => (
            <div key={layer.id} style={LAYER_STYLE}>
              <h3>{layer.title}</h3>
              <ul style={NODE_ROW_STYLE}>
                {ECOSYSTEM_NODES.filter((node) => node.layer === layer.id).map((node) => (
                  <li key={node.id}>
                    <button
                      type="button"
                      aria-pressed={node.id === active.id}
                      onClick={() => setActiveId(node.id)}
                      style={
                        node.id === active.id ? SELECTED_BUTTON_STYLE : NODE_BUTTON_STYLE
                      }
                    >
                      {node.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Node explanation" style={DETAIL_STYLE}>
        <h3>{active.title}</h3>
        <p>{active.plain}</p>
        <h4>How you spot it in a code base</h4>
        <ul>
          {active.spotIt.map((spot) => (
            <li key={spot}>{spot}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
