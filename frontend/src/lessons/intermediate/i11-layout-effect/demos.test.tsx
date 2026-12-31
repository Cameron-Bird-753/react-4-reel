// Demo tests for lesson i11 (docs/architecture/lessons-m14-spec.md section i11
// Tests): jsdom has no paint, so the tests assert the bus order. The Good
// tooltip measures in a layout effect, which runs before the commit that
// repositions it; the measure-in-effect variant uses a plain effect run after
// the commit. The on-screen wrong-place counter is a browser-only
// requestAnimationFrame probe and is not asserted here.
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { labBus } from '../../../lab/bus';
import type { TraceEvent } from '../../../lab/bus';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  i11Variants,
  goodTooltipVariant,
  measureInEffectVariant,
  heavyLayoutEffectVariant,
} from './variants';

const CONTROLS = ['mount', 'strict', 'step'] as const;

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

function renderDemo(Demo: (typeof i11Variants)[number]['Demo']) {
  return render(<DemoLab Demo={Demo} controls={[...CONTROLS]} />);
}

function effectsOnBus(comp: string, layout: boolean): TraceEvent[] {
  return labBus
    .getEvents()
    .filter(
      (event) =>
        event.kind === 'effect-run' && event.layout === layout && event.comp === comp,
    );
}

it('renders every i11 variant in DemoLab', async () => {
  for (const variant of i11Variants) {
    const view = renderDemo(variant.Demo);

    expect(await screen.findByRole('heading', { level: 3 })).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good tooltip runs its measurement in a layout effect before the repositioning commit', async () => {
  renderDemo(goodTooltipVariant.Demo);
  await screen.findByRole('heading', {
    name: 'The tooltip measures before the browser paints',
  });

    const layoutRuns = effectsOnBus('TooltipBubble', true);
  expect(layoutRuns.length).toBeGreaterThan(0);
  // The first mount already places the tooltip: the measurement must not
  // depend on a parent ref, which React has not attached at that moment.
  expect(document.querySelector('[data-role="tooltip"]')?.getAttribute('data-placement')).toBe(
    'below',
  );


  const events = labBus.getEvents();
  const firstLayoutIndex = events.indexOf(layoutRuns[0]);
  // A layout effect runs during the commit, so React has not called the
  // Profiler's commit callback yet.
  expect(events.slice(0, firstLayoutIndex).some((event) => event.kind === 'commit')).toBe(false);
  // The commit that places the tooltip comes after the layout effect run.
  const commitAfter = events.findIndex(
    (event, index) => index > firstLayoutIndex && event.kind === 'commit',
  );
  expect(commitAfter).toBeGreaterThan(firstLayoutIndex);

  // It is a layout effect, not a passive one: no plain effect run for the
  // measurement.
  expect(effectsOnBus('TooltipBubble', false)).toHaveLength(0);
});

it('the measure-in-effect variant uses a plain effect run after the commit', async () => {
  renderDemo(measureInEffectVariant.Demo);
  await screen.findByRole('heading', {
    name: 'The tooltip measures after the browser paints',
  });

  // A passive effect runs after the commit, so the heading can be on screen
  // before the effect has run: wait for the run line itself.
  await waitFor(() =>
    expect(effectsOnBus('TooltipBubble', false).length).toBeGreaterThan(0),
  );
  const passiveRuns = effectsOnBus('TooltipBubble', false);

  const events = labBus.getEvents();
  const firstRunIndex = events.indexOf(passiveRuns[0]);
  // A passive effect runs after the commit, so the browser has had the frame
  // with the tooltip in its first guess (above the message).
  expect(events.slice(0, firstRunIndex).some((event) => event.kind === 'commit')).toBe(true);
  // The measurement is never a layout effect in this variant.
  expect(effectsOnBus('TooltipBubble', true)).toHaveLength(0);
});

it('the heavy-layout-effect variant blocks the paint and reports the delay', async () => {
  renderDemo(heavyLayoutEffectVariant.Demo);
  await screen.findByRole('heading', { name: 'A heavy layout effect blocks the paint' });

  expect(
    screen.getByText(/The layout effect blocked the paint for \d+(\.\d+)? ms\./),
  ).toBeDefined();
});
