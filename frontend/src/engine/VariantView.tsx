// Variant view: the Good/Bad switch, the code viewer and the live demo, side
// by side (docs/architecture/engine-spec.md section 10). Reusable: the lesson
// page owns the URL and the "What happens next?" predictions (practice-spec
// section 3), the field guide reuses the block without a URL and never hides
// its demo.

import { useId, useMemo, useState, useSyncExternalStore } from 'react';
import { getPredictFirst, setPredictFirst, subscribePracticeProgress } from '../app/practiceProgress';
import { DemoLab } from '../panels/DemoLab';
import type { Control, Prediction, Variant } from './types';
import { CodeViewer, rewriteForDisplay } from './CodeViewer';
import { diffMarks } from './lineDiff';
import './engine.css';

export type VariantViewProps = {
  variants: Variant[];
  controls?: Control[];
  selectedId: string;
  onSelect: (id: string) => void;
  // Only the lesson page sets this: it turns on the "Predict first" toggle and
  // the prediction card in the demo column (practice-spec section 3).
  predict?: boolean;
};

function firstGood(variants: Variant[]): Variant | undefined {
  return variants.find((variant) => variant.kind === 'good');
}

type PredictionCardProps = {
  prediction: Prediction;
  name: string;
  onChoose: (index: number) => void;
};

function PredictionCard({ prediction, name, onChoose }: PredictionCardProps) {
  return (
    <div className="variant-prediction">
      <h3>What happens next?</h3>
      <p>{prediction.question}</p>
      <fieldset className="variant-prediction-choices">
        <legend>Choose one</legend>
        {prediction.choices.map((choice, index) => (
          <label key={`${index}-${choice}`} className="variant-option">
            <input
              type="radio"
              name={name}
              value={index}
              onChange={() => onChoose(index)}
            />
            {choice}
          </label>
        ))}
      </fieldset>
    </div>
  );
}

type PredictionResultProps = { prediction: Prediction; answer: number };

function PredictionResult({ prediction, answer }: PredictionResultProps) {
  const correct = answer === prediction.answer;

  function showTimeline() {
    const tab = document.getElementById('demo-tab-timeline');
    if (tab instanceof HTMLElement) {
      tab.click();
    }
  }

  return (
    <div className="variant-prediction-result" role="status">
      <p>
        <strong>{correct ? 'Correct' : 'Incorrect'}</strong> {prediction.explain}
      </p>
      <button type="button" onClick={showTimeline}>
        Check the Timeline
      </button>
    </div>
  );
}

export function VariantView({
  variants,
  controls,
  selectedId,
  onSelect,
  predict = false,
}: VariantViewProps) {
  const radioName = useId();
  const [showDiff, setShowDiff] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const predictFirst = useSyncExternalStore(subscribePracticeProgress, getPredictFirst);

  const selected = variants.find((variant) => variant.id === selectedId) ?? variants[0];
  const good = firstGood(variants);

  const prediction = predict ? selected.prediction : undefined;
  const answer = prediction ? answers[selected.id] : undefined;
  const askFirst = prediction !== undefined && predictFirst && answer === undefined;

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

  function choosePrediction(index: number) {
    setAnswers((current) => ({ ...current, [selected.id]: index }));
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
        {prediction && (
          <label className="variant-predict-toggle">
            <input
              type="checkbox"
              checked={predictFirst}
              onChange={(event) => setPredictFirst(event.currentTarget.checked)}
            />
            Predict first
          </label>
        )}

        {askFirst && prediction ? (
          <PredictionCard
            prediction={prediction}
            name={`${radioName}-prediction`}
            onChoose={choosePrediction}
          />
        ) : (
          <>
            <DemoLab key={selected.id} Demo={selected.Demo} controls={controls} />
            {prediction && answer !== undefined && (
              <PredictionResult prediction={prediction} answer={answer} />
            )}
          </>
        )}
      </div>
    </div>
  );
}
