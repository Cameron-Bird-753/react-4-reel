// Variant view: the Good/Bad switch, the code viewer and the live demo, side
// by side (docs/architecture/engine-spec.md section 10). Reusable: the lesson
// page owns the URL and the "What happens next?" predictions (practice-spec
// section 3), the field guide reuses the block without a URL and never hides
// its demo.

import { useId, useMemo, useState, useSyncExternalStore } from 'react';
import { getPredictFirst, setPredictFirst, subscribePracticeProgress } from '../app/practiceProgress';
import { getUiPrefs, setUiPrefs, subscribeUiPrefs } from '../app/uiPrefs';
import type { FieldGuideEntry } from '../fieldguide/entries';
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
  // The page's Field Guide registry: Break it names the entry whose demo is
  // the Bad variant (practice-spec section 4). The pages pass it; the engine
  // does not import the registry itself.
  entries?: FieldGuideEntry[];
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
  entries = [],
}: VariantViewProps) {
  const radioName = useId();
  const [showDiff, setShowDiff] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  // Break it (practice-spec section 4): the Bad variant chosen from the list,
  // or null. It is not copied into the selection: the "You broke" line below is
  // derived from this id and the current `selectedId`.
  const [breakListOpen, setBreakListOpen] = useState(false);
  const [broke, setBroke] = useState<{ id: string; label: string } | null>(null);
  const predictFirst = useSyncExternalStore(subscribePracticeProgress, getPredictFirst);
  // StrictMode is remembered in the shared UI-preferences store, so the callout
  // below and the DemoLab button always agree (usability-spec section 3).
  const strictMode = useSyncExternalStore(subscribeUiPrefs, getUiPrefs, getUiPrefs).strictMode;

  const selected = variants.find((variant) => variant.id === selectedId) ?? variants[0];
  const good = firstGood(variants);
  const badVariants = variants.filter((variant) => variant.kind === 'bad');

  // Clear the Break it state whenever the selection changes by any other route
  // (the switch, Back, a `?v=` link): only the path below sets `lastSelectedId`
  // to the id it is about to select, so the two stay equal for that change.
  const [lastSelectedId, setLastSelectedId] = useState(selected.id);
  if (lastSelectedId !== selected.id) {
    setLastSelectedId(selected.id);
    setBreakListOpen(false);
    if (broke !== null) {
      setBroke(null);
      setShowDiff(false);
    }
  }

  const brokeVariant = broke !== null && broke.id === selected.id ? broke : null;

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
    setBreakListOpen(false);
    setBroke(null);
    onSelect(id);
  }

  // Choosing a mistake selects that Bad variant with the diff marks already on.
  // `lastSelectedId` moves with the selection so the render below does not
  // mistake this deliberate change for an outside one and clear the state.
  function chooseMistake(variant: Variant) {
    setBroke({ id: variant.id, label: variant.label });
    setLastSelectedId(variant.id);
    setBreakListOpen(false);
    setShowDiff(true);
    onSelect(variant.id);
  }

  function fixIt() {
    if (!good) {
      return;
    }
    setBroke(null);
    setLastSelectedId(good.id);
    setBreakListOpen(false);
    setShowDiff(false);
    onSelect(good.id);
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
          {brokeVariant && (
            <p className="variant-broke">
              <strong>You broke:</strong> {brokeVariant.label}{' '}
              <button type="button" className="variant-fix" onClick={fixIt}>
                Fix it
              </button>
            </p>
          )}
        </div>

        {selected.kind === 'good' && badVariants.length > 0 && (
          <div className="variant-break">
            <button
              type="button"
              className="variant-break-toggle"
              aria-expanded={breakListOpen}
              onClick={() => setBreakListOpen((open) => !open)}
            >
              Break it
            </button>
            {breakListOpen && (
              <div className="variant-break-list">
                <p>Pick a mistake to apply to the Good variant:</p>
                <ul>
                  {badVariants.map((variant) => {
                    const entry = entries.find(
                      (candidate) => candidate.demo?.bad.id === variant.id,
                    );
                    return (
                      <li key={variant.id}>
                        <button
                          type="button"
                          className="variant-break-mistake"
                          onClick={() => chooseMistake(variant)}
                        >
                          {variant.label}
                          {entry && (
                            <span className="variant-break-entry">
                              {' '}
                              Field Guide: {entry.symptom}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        )}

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
        {selected.needsStrictMode && !strictMode && (
          <div className="variant-strict-callout" role="note">
            <p>
              This example is meant to be watched with StrictMode on (React&apos;s extra
              development calls).
            </p>
            <button type="button" onClick={() => setUiPrefs({ strictMode: true })}>
              Turn StrictMode on
            </button>
          </div>
        )}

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
