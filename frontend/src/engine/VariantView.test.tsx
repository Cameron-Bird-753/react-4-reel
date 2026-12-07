// The "What happens next?" prediction in VariantView (practice-spec section 3):
// with `predict` on the demo column asks the question first, the demo mounts
// only after a choice, and the result says correct or incorrect in words. The
// Field Guide uses VariantView without `predict`, so it never hides its demo.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { getPredictFirst } from '../app/practiceProgress';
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
  window.localStorage.clear();
});

afterEach(async () => {
  cleanup();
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
