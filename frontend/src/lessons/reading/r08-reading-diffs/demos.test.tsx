// Demo tests for lesson r08 (docs/architecture/lessons-m11-spec.md section r08
// Tests): the Good viewer marks the diff lines a chosen question points at and
// shows three review comments; the Bad viewer shows nothing until the reveal,
// then names the two hidden behaviour changes.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import { goodDiffReviewVariant, looksFineDiffVariant, r08Variants } from './variants';

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('renders every r08 variant in DemoLab', async () => {
  for (const variant of r08Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount']} />);

    expect(
      await screen.findByRole('heading', {
        name: variant.kind === 'good' ? 'Read the diff by behaviour' : 'A diff that looks fine',
      }),
    ).toBeDefined();
    expect(screen.getByRole('region', { name: 'Unified diff' })).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good viewer marks the lines a question points at', async () => {
  render(<DemoLab Demo={goodDiffReviewVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'Read the diff by behaviour' });

  const diff = screen.getByRole('list', { name: 'Unified diff' });
  const markedText = () =>
    Array.from(diff.querySelectorAll('[data-marked="true"]')).map(
      (element) => element.textContent ?? '',
    );

  // The first question is about the new effect, so its lines are marked.
  expect(markedText().some((text) => text.includes('useEffect'))).toBe(true);

  fireEvent.click(
    screen.getByRole('button', { name: 'Key change - does identity survive?' }),
  );

  expect(markedText().some((text) => text.includes('key={message.id}'))).toBe(true);
  expect(
    screen.getByText(/The rows move from index keys to message.id keys/),
  ).toBeDefined();
});

it('the Good viewer shows three review comments', async () => {
  render(<DemoLab Demo={goodDiffReviewVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'Read the diff by behaviour' });

  const review = screen.getByRole('region', { name: 'Review comments' });
  expect(
    within(review)
      .getAllByRole('heading', { level: 4 })
      .map((heading) => heading.textContent),
  ).toEqual([
    'src/chat/MessageList.tsx, the new effect',
    'src/chat/MessageList.tsx, draft state',
    'src/chat/MessageList.tsx, the list rows',
  ]);
  expect(
    within(review).getByText(/Effect and cleanup: subscribeToRoom returns its unsubscribe/),
  ).toBeDefined();
});

it('the Bad viewer reveals the two hidden changes', async () => {
  render(<DemoLab Demo={looksFineDiffVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'A diff that looks fine' });

  expect(screen.queryByText('An interval with no cleanup')).toBeNull();
  expect(screen.queryByText('The list key changed to the index')).toBeNull();

  const toggle = screen.getByRole('button', { name: 'Show what changed in behaviour' });
  expect(toggle.getAttribute('aria-expanded')).toBe('false');

  fireEvent.click(toggle);

  expect(
    await screen.findByRole('heading', { level: 4, name: 'An interval with no cleanup' }),
  ).toBeDefined();
  expect(
    screen.getByRole('heading', { level: 4, name: 'The list key changed to the index' }),
  ).toBeDefined();
  expect(toggle.getAttribute('aria-expanded')).toBe('true');
  expect(
    screen.getByText(/Every mount adds another timer, and the timer keeps calling/),
  ).toBeDefined();
});
