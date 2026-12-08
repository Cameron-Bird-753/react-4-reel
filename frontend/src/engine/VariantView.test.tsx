// The "What happens next?" prediction in VariantView (practice-spec section 3):
// with `predict` on the demo column asks the question first, the demo mounts
// only after a choice, and the result says correct or incorrect in words. The
// Field Guide uses VariantView without `predict`, so it never hides its demo.
// Break it (practice-spec section 4): a Good variant lists the Bad variants as
// mistakes, choosing one selects it with the diff on and says "You broke".
import { useState } from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { getPredictFirst } from '../app/practiceProgress';
import { getUiPrefs, resetUiPrefs, setUiPrefs } from '../app/uiPrefs';
import { fixtureEntries } from '../fieldguide/__fixtures__/fieldGuideFixtures';
import type { Variant } from './types';
import { VariantView } from './VariantView';

// Captured before any demo session patches the globals.
const originalSetTimeout = globalThis.setTimeout;

function GoodDemo() {
  return <p>Good demo running</p>;
}

function BadDemo() {
  return <p>Bad demo running</p>;
}

const QUESTION = 'How many renders does the click add?';
const EXPLAIN = 'The three setState calls in one click batch into a single render.';

const variants: Variant[] = [
  {
    id: 'good',
    label: 'the good one',
    kind: 'good',
    summary: 'The good fixture renders once.',
    Demo: GoodDemo,
    source: 'export const good = true;',
  },
  {
    id: 'bad',
    label: 'the bad one',
    kind: 'bad',
    summary: 'The bad fixture keeps the old value.',
    Demo: BadDemo,
    source: 'export const good = false;',
    prediction: {
      question: QUESTION,
      choices: ['Three renders', 'One render'],
      answer: 1,
      explain: EXPLAIN,
    },
  },
];

beforeEach(() => {
  resetUiPrefs();
  window.localStorage.clear();
});

afterEach(async () => {
  cleanup();
  resetUiPrefs();
  window.localStorage.clear();
  // The demo teardown is a microtask; wait until the patched globals are back.
  await waitFor(() => expect(globalThis.setTimeout).toBe(originalSetTimeout));
});

it('asks the question before mounting the demo when Predict first is on', () => {
  render(
    <VariantView variants={variants} selectedId="bad" onSelect={() => {}} predict />,
  );

  expect(screen.getByRole('checkbox', { name: 'Predict first' })).toHaveProperty(
    'checked',
    true,
  );
  expect(screen.getByRole('heading', { level: 3, name: 'What happens next?' })).toBeDefined();
  expect(screen.getByText(QUESTION)).toBeDefined();
  expect(screen.queryByText('Bad demo running')).toBeNull();
});

it('mounts the demo after the right answer and says Correct with the explanation', async () => {
  render(
    <VariantView variants={variants} selectedId="bad" onSelect={() => {}} predict />,
  );

  fireEvent.click(screen.getByRole('radio', { name: 'One render' }));

  expect(await screen.findByText('Bad demo running')).toBeDefined();
  const result = screen.getByRole('status');
  expect(result.textContent).toContain('Correct');
  expect(result.textContent).toContain(EXPLAIN);
  expect(screen.getByRole('button', { name: 'Check the Timeline' })).toBeDefined();
});

it('says Incorrect with the explanation for a wrong answer and still mounts the demo', async () => {
  render(
    <VariantView variants={variants} selectedId="bad" onSelect={() => {}} predict />,
  );

  fireEvent.click(screen.getByRole('radio', { name: 'Three renders' }));

  expect(await screen.findByText('Bad demo running')).toBeDefined();
  const result = screen.getByRole('status');
  expect(result.textContent).toContain('Incorrect');
  expect(result.textContent).toContain(EXPLAIN);
});

it('Check the Timeline opens the Timeline tab', async () => {
  render(
    <VariantView variants={variants} selectedId="bad" onSelect={() => {}} predict />,
  );

  fireEvent.click(screen.getByRole('radio', { name: 'One render' }));
  await screen.findByText('Bad demo running');

  fireEvent.click(screen.getByRole('button', { name: 'Check the Timeline' }));

  expect(screen.getByRole('tab', { name: 'Timeline' }).getAttribute('aria-selected')).toBe(
    'true',
  );
});

it('turns the question off when Predict first is unchecked, and remembers it', async () => {
  render(
    <VariantView variants={variants} selectedId="bad" onSelect={() => {}} predict />,
  );

  fireEvent.click(screen.getByRole('checkbox', { name: 'Predict first' }));

  expect(await screen.findByText('Bad demo running')).toBeDefined();
  expect(screen.queryByText(QUESTION)).toBeNull();
  expect(getPredictFirst()).toBe(false);

  cleanup();
  render(
    <VariantView variants={variants} selectedId="bad" onSelect={() => {}} predict />,
  );

  expect(await screen.findByText('Bad demo running')).toBeDefined();
  expect(screen.queryByText(QUESTION)).toBeNull();
});

it('never asks when the caller does not pass predict (the Field Guide)', async () => {
  render(<VariantView variants={variants} selectedId="bad" onSelect={() => {}} />);

  expect(screen.queryByRole('checkbox', { name: 'Predict first' })).toBeNull();
  expect(screen.queryByText(QUESTION)).toBeNull();
  expect(await screen.findByText('Bad demo running')).toBeDefined();
});

const ENTRY_NAME = 'Clock runs faster each time it is reopened';

// The real pages own the selection, so Break it needs the same controlled
// wrapper: clicking a mistake or Fix it must move `selectedId`.
function BreakHarness() {
  const [selectedId, setSelectedId] = useState('good');
  return (
    <VariantView
      variants={variants}
      selectedId={selectedId}
      onSelect={setSelectedId}
      entries={fixtureEntries}
    />
  );
}

function diffMarkCount(): number {
  return document.querySelectorAll('[data-diff]').length;
}

// The line lives inside the summary box, next to the Fix it button.
function brokeText(): string {
  return document.querySelector('.variant-broke')?.textContent ?? '';
}

it('lists the Bad variants as mistakes on a Good variant, with the Field Guide entry name', () => {
  render(<BreakHarness />);

  const toggle = screen.getByRole('button', { name: 'Break it' });
  expect(toggle.getAttribute('aria-expanded')).toBe('false');

  fireEvent.click(toggle);

  expect(toggle.getAttribute('aria-expanded')).toBe('true');
  expect(screen.getByText('Pick a mistake to apply to the Good variant:')).toBeDefined();
  const mistake = screen.getByRole('button', { name: /the bad one/ });
  expect(mistake.textContent).toContain(ENTRY_NAME);
});

it('applies the chosen mistake with the diff on and says You broke, and Fix it returns to Good', () => {
  render(<BreakHarness />);

  fireEvent.click(screen.getByRole('button', { name: 'Break it' }));
  fireEvent.click(screen.getByRole('button', { name: /the bad one/ }));

  expect(screen.getByRole('radio', { name: 'Bad: the bad one' })).toHaveProperty('checked', true);
  expect(brokeText()).toContain('You broke: the bad one');
  expect(screen.getByRole('button', { name: 'Diff vs Good' }).getAttribute('aria-pressed')).toBe(
    'true',
  );
  expect(diffMarkCount()).toBeGreaterThan(0);
  expect(
    document.querySelector('[data-diff="changed"], [data-diff="added"]')?.textContent,
  ).toMatch(/[+~]/);

  fireEvent.click(screen.getByRole('button', { name: 'Fix it' }));

  expect(screen.getByRole('radio', { name: 'Good: the good one' })).toHaveProperty('checked', true);
  expect(brokeText()).toBe('');
  expect(diffMarkCount()).toBe(0);
  expect(screen.getByRole('button', { name: 'Break it' })).toBeDefined();
});

it('clears the You broke state when the selection changes another way', () => {
  render(<BreakHarness />);

  fireEvent.click(screen.getByRole('button', { name: 'Break it' }));
  fireEvent.click(screen.getByRole('button', { name: /the bad one/ }));
  expect(brokeText()).toContain('You broke: the bad one');

  // The switch is not Break it, so the state must not come back with the variant.
  fireEvent.click(screen.getByRole('radio', { name: 'Good: the good one' }));
  expect(brokeText()).toBe('');
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: the bad one' }));
  expect(brokeText()).toBe('');
});


// A fixture with a variant that needs StrictMode and no prediction, so the
// demo mounts straight away, and one without the flag (usability-spec
// section 3).
const strictVariants: Variant[] = [
  {
    id: 'plain',
    label: 'the plain one',
    kind: 'good',
    summary: 'The plain fixture does not need StrictMode.',
    Demo: GoodDemo,
    source: 'export const plain = true;',
  },
  {
    id: 'flagged',
    label: 'the StrictMode one',
    kind: 'bad',
    summary: 'The flagged fixture only shows its point with StrictMode on.',
    Demo: BadDemo,
    source: 'export const flagged = true;',
    needsStrictMode: true,
  },
];

it('shows the needs-StrictMode callout when StrictMode is off', async () => {
  render(<VariantView variants={strictVariants} selectedId="flagged" onSelect={() => {}} />);

  const callout = screen.getByRole('note');
  expect(callout.textContent).toContain(
    "This example is meant to be watched with StrictMode on (React's extra development calls).",
  );
  expect(screen.getByRole('button', { name: 'Turn StrictMode on' })).toBeDefined();
  expect(await screen.findByText('Bad demo running')).toBeDefined();
});

it('hides the needs-StrictMode callout when StrictMode is on', () => {
  setUiPrefs({ strictMode: true });

  render(<VariantView variants={strictVariants} selectedId="flagged" onSelect={() => {}} />);

  expect(screen.queryByRole('note')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Turn StrictMode on' })).toBeNull();
  expect(screen.getByRole('button', { name: 'StrictMode on' })).toBeDefined();
});

it('Turn StrictMode on sets the store and the demo restarts with StrictMode on', async () => {
  render(<VariantView variants={strictVariants} selectedId="flagged" onSelect={() => {}} />);

  fireEvent.click(screen.getByRole('button', { name: 'Turn StrictMode on' }));

  expect(await screen.findByRole('button', { name: 'StrictMode on' })).toBeDefined();
  expect(getUiPrefs().strictMode).toBe(true);
  expect(screen.queryByRole('note')).toBeNull();
});

it('does not show the callout for a variant without the flag', () => {
  render(<VariantView variants={strictVariants} selectedId="plain" onSelect={() => {}} />);

  expect(screen.queryByRole('note')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Turn StrictMode on' })).toBeNull();
});
