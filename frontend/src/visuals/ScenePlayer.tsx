// Plays one scene: docs/architecture/visuals-spec.md section 1. It starts
// paused. The caption is announced only when the learner steps by hand, so
// playing does not flood a screen reader.
import { useEffect, useId, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { Scene } from './types';
import './visuals.css';

// Long enough to read a caption of 20 to 30 words and watch the picture.
export const STEP_MS = { normal: 7000, slow: 11000 } as const;
type Speed = keyof typeof STEP_MS;

export function ScenePlayer({ scene }: { scene: Scene }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<Speed>('normal');
  const captionId = useId();

  const last = scene.steps.length - 1;
  const atEnd = step === last;
  // Playing ends by itself on the last step: no effect has to switch it off.
  const running = playing && !atEnd;
  const current = scene.steps[step];
  const Picture = scene.Picture;

  useEffect(() => {
    if (!running) {
      return;
    }
    const timer = setTimeout(() => setStep((value) => Math.min(value + 1, last)), STEP_MS[speed]);
    return () => clearTimeout(timer);
  }, [running, step, speed, last]);

  function goTo(next: number): void {
    setPlaying(false);
    setStep(Math.max(0, Math.min(last, next)));
  }

  function togglePlay(): void {
    if (running) {
      setPlaying(false);
      return;
    }
    if (atEnd) {
      setStep(0);
    }
    setPlaying(true);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    // The speed list uses the arrow keys itself.
    if (event.target instanceof HTMLSelectElement || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(step + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goTo(step - 1);
    }
  }

  return (
    <div className="scene-player" role="group" aria-label={`Animation: ${scene.title}`} onKeyDown={onKeyDown}>
      <div className="scene-picture" role="img" aria-labelledby={captionId}>
        <Picture step={step} />
      </div>

      <div className="scene-words" aria-live={playing ? 'off' : 'polite'}>
        <p className="scene-step-title">
          <span className="scene-count">
            Step {step + 1} of {scene.steps.length}
          </span>{' '}
          {current.title}
        </p>
        <p id={captionId} className="scene-caption">
          {current.caption}
        </p>
      </div>

      <div className="scene-controls">
        <button type="button" className="scene-play" onClick={togglePlay}>
          {running ? 'Pause' : atEnd ? 'Play again' : 'Play'}
        </button>
        <button type="button" aria-disabled={step === 0} onClick={() => goTo(step - 1)}>
          Back
        </button>
        <button type="button" aria-disabled={atEnd} onClick={() => goTo(step + 1)}>
          Next
        </button>
        <label>
          Speed{' '}
          <select value={speed} onChange={(event) => setSpeed(event.currentTarget.value as Speed)}>
            <option value="normal">Normal</option>
            <option value="slow">Slow</option>
          </select>
        </label>
      </div>

      <ol className="scene-steps" aria-label="Steps">
        {scene.steps.map((item, index) => (
          // Titles can repeat, and the steps never change their order.
          <li key={index}>
            <button
              type="button"
              aria-current={index === step ? 'step' : undefined}
              aria-label={`Step ${index + 1}: ${item.title}`}
              onClick={() => goTo(index)}
            >
              {index + 1}
            </button>
          </li>
        ))}
      </ol>

      {scene.limits && <p className="scene-limits">What the drawing leaves out: {scene.limits}</p>}
    </div>
  );
}
