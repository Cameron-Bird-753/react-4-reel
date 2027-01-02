// Glossary page: docs/architecture/engine-spec.md section 11. Terms are
// listed sorted by their display term; the entries prop is the test hook for
// fixtures while the registry is empty.

import { findScene } from '../visuals/scenes';
import type { GlossaryRow } from './glossary';
import { glossaryEntries } from './glossary';
import './fieldguide.css';

export type GlossaryPageProps = {
  entries?: GlossaryRow[];
};

function WatchLink({ id }: { id: string }) {
  const scene = findScene(id);
  return scene ? (
    <p>
      <a href={`#/visuals/${scene.id}`}>Watch it: {scene.question}</a>
    </p>
  ) : null;
}

export function GlossaryPage({ entries = glossaryEntries() }: GlossaryPageProps) {
  const sorted = [...entries].sort((a, b) => a.entry.term.localeCompare(b.entry.term));

  return (
    <section>
      <h1>Glossary</h1>
      {sorted.length === 0 ? (
        <p>No terms yet.</p>
      ) : (
        <dl className="glossary-list">
          {sorted.map(({ id, entry }) => (
            <div key={id} className="glossary-entry" id={`term-${id}`}>
              <dt>{entry.term}</dt>
              <dd>
                <p>{entry.plain}</p>
                <p className="glossary-technical">{entry.technical}</p>
                {entry.scene && <WatchLink id={entry.scene} />}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
