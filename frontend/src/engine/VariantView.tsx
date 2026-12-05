// Variant view: the Good/Bad switch, the code viewer and the live demo, side
// by side (docs/architecture/engine-spec.md section 10). Reusable: the lesson
// page owns the URL, the field guide reuses the block without a URL.

import { useId, useMemo, useState } from 'react';
import { DemoLab } from '../panels/DemoLab';
import type { Control, Variant } from './types';
import { CodeViewer, rewriteForDisplay } from './CodeViewer';
import { diffMarks } from './lineDiff';
import './engine.css';

export type VariantViewProps = {
  variants: Variant[];
  controls?: Control[];
  selectedId: string;
  onSelect: (id: string) => void;
};

function firstGood(variants: Variant[]): Variant | undefined {
  return variants.find((variant) => variant.kind === 'good');
}

export function VariantView({ variants, controls, selectedId, onSelect }: VariantViewProps) {
  const radioName = useId();
  const [showDiff, setShowDiff] = useState(false);

  const selected = variants.find((variant) => variant.id === selectedId) ?? variants[0];
  const good = firstGood(variants);

  // "Diff vs Good" compares the displayed sources: the `@lab/react` rewrite
  // keeps the line count, so marks land on the variant's own lines.
  const marks = useMemo(() => {
    if (!showDiff || !good || selected.kind !== 'bad') {
      return undefined;
    }
    return diffMarks(rewriteForDisplay(good.source), rewriteForDisplay(selected.source));
  }, [showDiff, good, selected]);

  function chooseVariant(id: string) {
    setShowDiff(false);
    onSelect(id);
  }

  return (
    <div className="variant-view">
      <div className="variant-code">
        <fieldset className="variant-switch">
          <legend>Variant</legend>
          {variants.map((variant) => (
            <label key={variant.id} className="variant-option">
              <input
                type="radio"
                name={radioName}
                value={variant.id}
                checked={variant.id === selected.id}
                onChange={() => chooseVariant(variant.id)}
              />
              {variant.kind === 'good' ? 'Good' : 'Bad'}: {variant.label}
            </label>
          ))}
        </fieldset>

        <div className="variant-summary" aria-live="polite">
          <h3>What you are looking at</h3>
          <p>
            <strong className="variant-summary-kind">
              {selected.kind === 'good' ? 'Good' : 'Bad'}
            </strong>{' '}
            {selected.summary}
          </p>
        </div>

        {selected.kind === 'bad' && good && (
          <button
            type="button"
            className="variant-diff-toggle"
            aria-pressed={showDiff}
            onClick={() => setShowDiff((on) => !on)}
          >
            Diff vs Good
          </button>
        )}

        <CodeViewer
          code={selected.source}
          highlights={selected.highlights}
          diffMarks={marks}
          label={`Code for the ${selected.kind} variant`}
        />
      </div>

      <div className="variant-demo">
        <DemoLab key={selected.id} Demo={selected.Demo} controls={controls} />
      </div>
    </div>
  );
}
