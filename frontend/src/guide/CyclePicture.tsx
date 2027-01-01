// The moving picture on the guide page (docs/architecture/usability-spec.md
// section 5.2). It always shows the step the page has selected; Play only asks
// the page for the next step, so the URL, the text and the picture stay equal.
import { useEffect, useId } from 'react';
import type { CycleStepId } from '../engine/cycle';
import { CYCLE_STEPS, cycleStep } from '../engine/cycle';
import { Box, Canvas, Dot, Line, Words } from '../visuals/draw';
import { STEP_MS } from '../visuals/ScenePlayer';
import '../visuals/visuals.css';

const CAPTIONS: Record<CycleStepId, string> = {
  trigger:
    'A message from a server arrives, and code sets count from 0 to 1. React notes the new value and plans a render. The page and the screen still show 0.',
  render:
    'React calls your component, now with count 1. It returns a plan of what the page should look like. This is only a calculation: the page and the screen still show 0.',
  commit:
    'React applies the plan: the text in the page is now 1. useLayoutEffect runs in this step too, before the paint. The screen still shows 0.',
  paint:
    'The browser draws the page, and now the user sees 1. The timer that the effect started for count 0 is still running.',
  effects:
    'React runs useEffect. First the cleanup stops the timer for 0, then the effect starts a timer for 1. If an effect sets state, the cycle starts again at Trigger.',
};

const stationX = (index: number) => 6 + index * 96;
const PANEL = { component: 6, page: 170, screen: 334 } as const;

function Picture({ index }: { index: number }) {
  // What is true from which step on.
  const rendered = index >= 1;
  const committed = index >= 2;
  const painted = index >= 3;
  const effectsRan = index >= 4;
  return (
    <Canvas>
      <Line from={[stationX(0) + 42, 16]} to={[stationX(4) + 42, 16]} />
      <Dot x={stationX(index) + 42} y={16} />
      {CYCLE_STEPS.map((step, place) => (
        <Box
          key={step.id}
          x={stationX(place)}
          y={32}
          w={84}
          h={34}
          label={step.title}
          tone={place === index ? 'active' : 'plain'}
        />
      ))}
      <Line from={[432, 68]} to={[432, 82]} />
      <Line from={[432, 82]} to={[48, 82]} />
      <Line from={[48, 82]} to={[48, 69]} arrow />
      <Words x={240} y={99} anchor="middle" small tone="dim">
        again, if an effect sets state
      </Words>

      <Box x={PANEL.component} y={110} w={140} h={122} label="" tone={index === 1 ? 'active' : 'plain'} />
      <Box x={PANEL.page} y={110} w={140} h={122} label="" tone={index === 2 ? 'active' : 'plain'} />
      <Box x={PANEL.screen} y={110} w={140} h={122} label="" tone={index === 3 ? 'active' : 'plain'} />
      <Words x={PANEL.component + 70} y={131} anchor="middle">
        Component
      </Words>
      <Words x={PANEL.page + 70} y={131} anchor="middle">
        Page (DOM)
      </Words>
      <Words x={PANEL.screen + 70} y={131} anchor="middle">
        Screen
      </Words>
      <Box x={PANEL.component + 12} y={142} w={116} h={34} label={`count: ${rendered ? 1 : 0}`} />
      <Box x={PANEL.page + 12} y={142} w={116} h={34} label={`<b>${committed ? 1 : 0}</b>`} />
      <Box x={PANEL.screen + 12} y={142} w={116} h={34} label={painted ? '1' : '0'} />

      {/* The new value waits, becomes a plan, and the plan goes to the page. */}
      <Box
        x={(committed ? PANEL.page : PANEL.component) + 12}
        y={186}
        w={116}
        h={34}
        label={rendered ? 'plan: 1' : 'next: 1'}
        tone={rendered ? 'active' : 'warn'}
        ghost
        hidden={painted}
      />
      <Box
        x={(painted ? PANEL.screen : PANEL.page) + 12}
        y={186}
        w={116}
        h={34}
        label="drawn"
        tone="active"
        hidden={index !== 3}
      />

      <Words x={6} y={271} small tone="dim">
        Outside React:
      </Words>
      <Box
        x={effectsRan ? PANEL.screen : PANEL.page}
        y={250}
        w={140}
        h={34}
        label={effectsRan ? '0: stopped' : 'timer for 0'}
        tone={effectsRan ? 'dim' : 'plain'}
      />
      <Box
        x={effectsRan ? PANEL.page : PANEL.component}
        y={effectsRan ? 250 : 190}
        w={140}
        h={34}
        label="timer for 1"
        tone="ok"
        hidden={!effectsRan}
      />
    </Canvas>
  );
}

export type CyclePictureProps = {
  step: CycleStepId;
  // The page owns this, so that a choice by hand can stop the animation.
  playing: boolean;
  onPlayingChange: (playing: boolean) => void;
  onStepChange?: (step: CycleStepId) => void;
};

export function CyclePicture({ step, playing, onPlayingChange, onStepChange }: CyclePictureProps) {
  const captionId = useId();
  const index = CYCLE_STEPS.findIndex((candidate) => candidate.id === step);
  const last = CYCLE_STEPS.length - 1;
  const atEnd = index === last;

  useEffect(() => {
    if (!playing || atEnd) {
      return;
    }
    const timer = setTimeout(() => {
      if (index + 1 === last) {
        onPlayingChange(false);
      }
      onStepChange?.(CYCLE_STEPS[index + 1].id);
    }, STEP_MS.normal);
    return () => clearTimeout(timer);
  }, [playing, atEnd, index, last, onPlayingChange, onStepChange]);

  function togglePlay(): void {
    if (!playing && atEnd) {
      onStepChange?.(CYCLE_STEPS[0].id);
    }
    onPlayingChange(!playing);
  }

  return (
    <div className="scene-player" role="group" aria-label="Animation: one update, from trigger to effects">
      <div className="scene-picture" role="img" aria-labelledby={captionId}>
        <Picture index={index} />
      </div>
      <div className="scene-words" aria-live={playing ? 'off' : 'polite'}>
        <p className="scene-step-title">
          <span className="scene-count">
            Step {index + 1} of {CYCLE_STEPS.length}
          </span>{' '}
          {cycleStep(step).title}
        </p>
        <p id={captionId} className="scene-caption">
          {CAPTIONS[step]}
        </p>
      </div>
      <div className="scene-controls">
        <button type="button" className="scene-play" onClick={togglePlay}>
          {playing ? 'Pause' : atEnd ? 'Play again' : 'Play'}
        </button>
      </div>
      <p className="scene-limits">
        What the drawing leaves out: useEffect usually runs after the paint, as drawn here. After a
        click or a key press React may run it before the paint. useLayoutEffect always runs before
        the paint. On the first mount there is no old timer to stop.
      </p>
    </div>
  );
}
