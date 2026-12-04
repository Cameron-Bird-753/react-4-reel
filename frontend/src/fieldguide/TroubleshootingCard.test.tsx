import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from '../app/App';
import { fixtureLesson } from '../lessons/__fixtures__/lessonFixture';
import {
  buildTroubleshootingQuestion,
  TROUBLESHOOTING_STEPS,
  TroubleshootingCard,
} from './TroubleshootingCard';

const notes = {
  describe: 'The clock keeps ticking after it is closed.',
  owner: 'The clock component owns the interval.',
  hypothesis: 'A missing cleanup: add one, then reopen.',
};

// Captured before any demo session patches the globals.
const originalSetTimeout = globalThis.setTimeout;
const originalClipboard = Object.getOwnPropertyDescriptor(window.navigator, 'clipboard');

function setClipboard(value: unknown) {
  Object.defineProperty(window.navigator, 'clipboard', { configurable: true, value });
}

// Goes through the hash router without jsdom's own asynchronous hashchange.
function goTo(hash: string) {
  act(() => {
    window.history.replaceState(null, '', hash);
    window.dispatchEvent(new Event('hashchange'));
  });
}

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '#/');
});

afterEach(async () => {
  cleanup();
  // The lesson page mounts a DemoLab; wait for its teardown microtask.
  await waitFor(() => expect(globalThis.setTimeout).toBe(originalSetTimeout));
  if (originalClipboard) {
    Object.defineProperty(window.navigator, 'clipboard', originalClipboard);
  } else {
    Reflect.deleteProperty(window.navigator, 'clipboard');
  }
});

it('shows the 7 steps in curriculum order, with the filled notes under their step', () => {
  render(<TroubleshootingCard notes={notes} />);

  const steps = screen.getAllByRole('listitem');
  expect(steps).toHaveLength(7);

  TROUBLESHOOTING_STEPS.forEach((step, index) => {
    const item = steps[index];
    expect(within(item).getByRole('heading', { level: 4, name: step.name })).toBeDefined();
    expect(within(item).getByText(step.meaning)).toBeDefined();
  });

  expect(within(steps[0]).getByText(notes.describe)).toBeDefined();
  expect(within(steps[2]).getByText(notes.owner)).toBeDefined();
  expect(within(steps[5]).getByText(notes.hypothesis)).toBeDefined();
  // Empty steps stay short.
  expect(within(steps[1]).getByText('Not filled in yet.')).toBeDefined();
});

it('builds one question that contains the filled notes', () => {
  const question = buildTroubleshootingQuestion(notes);

  expect(question).toContain(notes.describe);
  expect(question).toContain(notes.owner);
  expect(question).toContain(notes.hypothesis);
  expect(question).toContain('What is the most likely cause');

  render(<TroubleshootingCard notes={notes} />);
  const box = screen.getByRole('textbox', { name: 'Question for an AI agent' }) as HTMLTextAreaElement;
  expect(box.readOnly).toBe(true);
  expect(box.value).toBe(question);
});

it('copies the question with navigator.clipboard.writeText', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  setClipboard({ writeText });

  render(<TroubleshootingCard notes={notes} />);
  fireEvent.click(screen.getByRole('button', { name: 'Copy question' }));

  await waitFor(() =>
    expect(writeText).toHaveBeenCalledWith(buildTroubleshootingQuestion(notes)),
  );
  expect(screen.queryByText('Press Ctrl+C')).toBeNull();
});

it('shows the card in the How to spot it section of a lesson page with notes', async () => {
  render(<App lessons={[fixtureLesson]} />);

  goTo('#/lesson/b99');

  const spotIt = screen.getByRole('heading', { level: 2, name: 'How to spot it' }).closest('section');
  expect(spotIt).not.toBeNull();
  expect(
    within(spotIt as HTMLElement).getByRole('heading', { name: '7-step troubleshooting card' }),
  ).toBeDefined();
  expect(
    within(spotIt as HTMLElement).getByText(fixtureLesson.troubleshooting?.describe ?? ''),
  ).toBeDefined();

  await screen.findByText('Good demo count: 0');
});

it('does not show the card for a lesson without troubleshooting notes', async () => {
  const lessonWithoutNotes = { ...fixtureLesson, troubleshooting: undefined };
  render(<App lessons={[lessonWithoutNotes]} />);

  goTo('#/lesson/b99');

  expect(screen.queryByRole('heading', { name: '7-step troubleshooting card' })).toBeNull();
  await screen.findByText('Good demo count: 0');
});
