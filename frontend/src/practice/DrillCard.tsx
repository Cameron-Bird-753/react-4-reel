// One spot-the-bug drill: docs/architecture/practice-spec.md section 2. Shows
// the snippet in the lesson code viewer, the choices as radio buttons and a
// Check button; the result is text (Correct / Incorrect plus the why) and the
// link to the Field Guide entry it trains. The last result is saved in the
// practice progress key.
import { useId, useState } from 'react';
import type { DrillResult } from '../app/practiceProgress';
import { recordDrillResult } from '../app/practiceProgress';
import { CodeViewer } from '../engine/CodeViewer';
import { findEntry } from '../fieldguide/entries';
import { todayStamp } from './daily';
import type { Drill } from './types';

export type DrillCardProps = {
  drill: Drill;
  // The saved result of an earlier visit, shown under the question.
  previous?: DrillResult;
};

export function DrillCard({ drill, previous }: DrillCardProps) {
  const groupName = useId();
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const entry = findEntry(drill.entryId);
  const isCorrect = selected === drill.answer;

  function check() {
    if (selected === null || checked) {
      return;
    }
    setChecked(true);
    recordDrillResult(drill.id, selected === drill.answer, todayStamp());
  }

  return (
    <fieldset className="drill" data-drill-id={drill.id}>
      <legend>{drill.question}</legend>
      {previous && (
        <p className="drill-previous">
          Last result: {previous.correct ? 'correct' : 'incorrect'} on {previous.date}
        </p>
      )}
      <CodeViewer code={drill.snippet} label={`Snippet for ${drill.id}`} />

      <div className="drill-choices">
        {drill.choices.map((choice, choiceIndex) => (
          <label key={choiceIndex} className="drill-choice">
            <input
              type="radio"
              name={groupName}
              value={choiceIndex}
              checked={selected === choiceIndex}
              disabled={checked}
              onChange={() => setSelected(choiceIndex)}
            />
            {choice}
          </label>
        ))}
      </div>

      <button type="button" onClick={check} disabled={selected === null || checked}>
        Check
      </button>

      {checked && (
        <div className="drill-result" role="status">
          <p className={isCorrect ? 'drill-verdict correct' : 'drill-verdict incorrect'}>
            {isCorrect ? 'Correct.' : 'Incorrect.'} {drill.why}
          </p>
          {entry && (
            <p className="drill-entry-link">
              <a href={`#/field-guide/${entry.id}`}>Field Guide: {entry.plainSymptom}</a>
            </p>
          )}
        </div>
      )}
    </fieldset>
  );
}
