// Guide page behaviour (docs/architecture/usability-spec.md section 5.2): the
// step diagram, the step panel, Previous / Next and the lesson links. The URL
// side of step selection is covered by the App test; this file uses a spy so
// the page stays a controlled component.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { CYCLE_STEPS, LESSON_CYCLE, cycleStep } from '../engine/cycle';
import { labBus } from '../lab/bus';
import { labValues } from '../lab/values';
import { lessons } from '../lessons';
import { ReactCyclePage } from './ReactCyclePage';

afterEach(async () => {
  cleanup();
  labBus.clear();
  // The demo root unmounts in a microtask; wait so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

function panelSection(heading: string): HTMLElement {
  const title = screen.getByRole('heading', { name: heading });
  const section = title.closest('section');
  if (!(section instanceof HTMLElement)) {
    throw new Error(`No section around the "${heading}" heading`);
  }
  return section;
}

it('shows the five steps in order and marks the selected one in words and ARIA', () => {
  render(<ReactCyclePage step="commit" />);

  expect(
    screen.getByRole('heading', { level: 1, name: 'How React updates the page' }),
  ).toBeDefined();
  const diagram = screen.getByRole('list', { name: 'The five steps of the update cycle' });
  const diagramButtons = within(diagram).getAllByRole('button');
  expect(diagramButtons).toHaveLength(CYCLE_STEPS.length);

  for (const step of CYCLE_STEPS) {
    const button = within(diagram).getByRole('button', { name: new RegExp(`^${step.title}`) });
    if (step.id === 'commit') {
      expect(button.getAttribute('aria-current')).toBe('step');
      expect(button.textContent).toContain('(you are here)');
    } else {
      expect(button.getAttribute('aria-current')).toBeNull();
      expect(button.textContent).not.toContain('(you are here)');
    }
  }

  expect(screen.getByText(/An effect or an event that sets state/)).toBeDefined();
});

it('shows the selected step panel with all five parts', () => {
  render(<ReactCyclePage step="effects" />);
  const effects = cycleStep('effects');

  expect(screen.getByRole('heading', { level: 2, name: 'Effects' })).toBeDefined();
  for (const heading of [
    'Plain',
    'Technical',
    'In the Timeline',
    'In the DOM panel',
    'Usually next',
  ]) {
    expect(within(panelSection(heading)).getByRole('heading', { name: heading })).toBeDefined();
  }
  expect(screen.getByText(effects.plain)).toBeDefined();
  expect(screen.getByText(effects.technical)).toBeDefined();
  expect(screen.getByText(effects.timeline)).toBeDefined();
  expect(screen.getByText(effects.dom)).toBeDefined();
  expect(screen.getByText(effects.next)).toBeDefined();
});

it('changes the step from the diagram and from Previous / Next', () => {
  const onStepChange = vi.fn();
  const { rerender } = render(<ReactCyclePage step="trigger" onStepChange={onStepChange} />);

  const previous = screen.getByRole('button', { name: 'Previous' });
  const next = screen.getByRole('button', { name: 'Next' });
  expect(previous).toHaveProperty('disabled', true);
  expect(next).toHaveProperty('disabled', false);

  fireEvent.click(next);
  expect(onStepChange).toHaveBeenLastCalledWith('render');

  const diagram = screen.getByRole('list', { name: 'The five steps of the update cycle' });
  fireEvent.click(within(diagram).getByRole('button', { name: /^Paint/ }));
  expect(onStepChange).toHaveBeenLastCalledWith('paint');

  rerender(<ReactCyclePage step="effects" onStepChange={onStepChange} />);
  expect(screen.getByRole('button', { name: 'Next' })).toHaveProperty('disabled', true);
  fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
  expect(onStepChange).toHaveBeenLastCalledWith('paint');
});

it('links to every lesson whose LESSON_CYCLE entry has the step', () => {
  const expected = lessons.filter((lesson) => LESSON_CYCLE[lesson.id]?.includes('commit'));

  render(<ReactCyclePage step="commit" />);

  const links = within(panelSection('Lessons about this step')).getAllByRole('link');
  expect(links.map((link) => link.textContent)).toEqual(
    expected.map((lesson) => `${lesson.id}: ${lesson.title}`),
  );
  expect(links.map((link) => link.getAttribute('href'))).toEqual(
    expected.map((lesson) => `#/lesson/${lesson.id}`),
  );
});

it('adds a setState line, then a render line, when +1 is clicked in the demo', async () => {
  render(<ReactCyclePage step="trigger" />);

  // The demo lives in its own root, so wait for its first render.
  const plus = await screen.findByRole('button', { name: '+1' });
  fireEvent.click(screen.getByRole('tab', { name: 'Timeline' }));
  labBus.clear();

  fireEvent.click(plus);

  await waitFor(() => {
    const kinds = labBus.getEvents().map((event) => event.kind);
    expect(kinds).toContain('set-state');
    expect(kinds).toContain('render');
  });
  const kinds = labBus.getEvents().map((event) => event.kind);
  expect(kinds.indexOf('render')).toBeGreaterThan(kinds.indexOf('set-state'));

  // The Timeline shows the same two lines.
  expect(await screen.findByText(/setState CycleCounter hook 1/)).toBeDefined();
  expect(screen.getByText(/^render CycleCounter$/)).toBeDefined();
});
