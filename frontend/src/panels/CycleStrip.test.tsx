// Tests for the Timeline cycle strip (docs/architecture/usability-spec.md
// section 6): which step each event kind marks, the "(last)" mark for lines
// outside the cycle, the sentence under the row and the guide links.
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import type { TracePayload } from '../lab/bus';
import { CYCLE_STEPS, OUTSIDE_CYCLE_TEXT } from '../engine/cycle';
import type { CycleStripProps } from './CycleStrip';
import { CycleStrip } from './CycleStrip';

const who = { comp: 'Clock', instance: 1 };

function makeEvent(payload: TracePayload, seq = 1) {
  return { seq, t: 0, ...payload };
}

function renderStrip(overrides: Partial<CycleStripProps> = {}) {
  const props: CycleStripProps = {
    events: [],
    current: null,
    paused: true,
    selected: false,
    ...overrides,
  };
  return render(<CycleStrip {...props} />);
}

function row() {
  return screen.getByRole('group', { name: 'Where this line sits in the update cycle' });
}

function markedLink(): HTMLElement | null {
  return row().querySelector('a[aria-current="step"]');
}

function sentence(): HTMLElement | null {
  return document.querySelector('.cycle-strip-sentence');
}

afterEach(cleanup);

it.each<[string, TracePayload, string]>([
  ['setState', { kind: 'set-state', ...who, hook: 1, from: 0, to: 1 }, 'Trigger'],
  ['dispatch', { kind: 'dispatch', ...who, hook: 1, action: { type: 'tick' } }, 'Trigger'],
  ['render', { kind: 'render', ...who }, 'Render'],
  ['commit (mount)', { kind: 'commit', phase: 'mount' }, 'Commit'],
  ['commit (update)', { kind: 'commit', phase: 'update' }, 'Commit'],
  ['unmount', { kind: 'unmount', ...who }, 'Commit'],
  [
    'layout effect run',
    { kind: 'effect-run', ...who, effect: 1, layout: true, deps: 'mount' },
    'Commit',
  ],
  [
    'passive effect run',
    { kind: 'effect-run', ...who, effect: 1, layout: false, deps: [0] },
    'Effects',
  ],
  ['passive cleanup', { kind: 'cleanup', ...who, effect: 1, layout: false }, 'Effects'],
])('marks the %s line as the %s step, with "(now)"', (_name, payload, title) => {
  const current = makeEvent(payload);
  renderStrip({ events: [current], current });

  const marked = markedLink();
  expect(marked).not.toBeNull();
  expect(marked?.textContent).toBe(`${title} (now) (opens the guide)`);
  expect(sentence()?.textContent).toMatch(new RegExp(`^Just happened: ${title}\\. `));
});

it.each<[string, TracePayload]>([
  [
    'resource-start',
    { kind: 'resource-start', id: 1, type: 'timeout', label: 'setTimeout 1000 ms', owner: who },
  ],
  ['resource-stop', { kind: 'resource-stop', id: 1 }],
])('marks the nearest earlier step with "(last)" for a %s line outside the cycle', (_name, payload) => {
  const renderEvent = makeEvent({ kind: 'render', ...who }, 1);
  const commitEvent = makeEvent({ kind: 'commit', phase: 'update' }, 2);
  const current = makeEvent(payload, 3);
  renderStrip({ events: [renderEvent, commitEvent, current], current, paused: true });

  const marked = markedLink();
  expect(marked?.textContent).toBe('Commit (last) (opens the guide)');
  expect(sentence()?.textContent).toBe(`${OUTSIDE_CYCLE_TEXT} (after Commit)`);
});

it('shows no outside sentence when no earlier step exists', () => {
  const current = makeEvent({ kind: 'resource-start', id: 1, type: 'listener', label: 'resize', owner: null });
  renderStrip({ events: [current], current, paused: true });

  expect(markedLink()).toBeNull();
  expect(sentence()?.textContent).toBe(OUTSIDE_CYCLE_TEXT);
});

it('hides the sentence while running and nothing is selected', () => {
  const current = makeEvent({ kind: 'render', ...who });
  renderStrip({ events: [current], current, paused: false, selected: false });

  expect(markedLink()?.textContent).toContain('(now)');
  expect(sentence()).toBeNull();
});

it('shows the sentence for a selected line while running', () => {
  const current = makeEvent({ kind: 'render', ...who });
  renderStrip({ events: [current], current, paused: false, selected: true });

  expect(sentence()?.textContent).toMatch(/^Just happened: Render\. /);
});

it('shows the waiting sentence when paused with no events', () => {
  const { unmount } = renderStrip({ events: [], current: null, paused: true });

  expect(markedLink()).toBeNull();
  expect(screen.getByText('Waiting for the first event.')).toBeTruthy();
  unmount();
});

it('shows no waiting sentence when running with no events', () => {
  renderStrip({ events: [], current: null, paused: false });

  expect(screen.queryByText('Waiting for the first event.')).toBeNull();
  expect(sentence()).toBeNull();
});

it('links every step title to the guide step in a new tab', () => {
  renderStrip({ events: [], current: null, paused: false });

  for (const step of CYCLE_STEPS) {
    const link = within(row()).getByRole('link', {
      name: new RegExp(`^${step.title}.*\\(opens the guide\\)`),
    });
    expect(link.getAttribute('href')).toBe(`#/react-cycle?step=${step.id}`);
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  }
  expect(within(row()).getAllByRole('link')).toHaveLength(CYCLE_STEPS.length);
});
