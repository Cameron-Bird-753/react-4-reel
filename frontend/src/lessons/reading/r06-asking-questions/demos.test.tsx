// Demo tests for lesson r06 (docs/architecture/lessons-m8-spec.md section r06
// Tests): the Good form builds one question that contains every filled step,
// and the Bad vague question shows the questions a helper has to ask back.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import { goodQuestionBuilderVariant, r06Variants, vagueQuestionVariant } from './variants';

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('renders every r06 variant in DemoLab', async () => {
  for (const variant of r06Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount']} />);

    expect(
      await screen.findByRole('heading', {
        name:
          variant.kind === 'good'
            ? 'Build a question a helper can answer'
            : 'A vague question gets a vague answer',
      }),
    ).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good form builds a question that contains every filled step', async () => {
  render(<DemoLab Demo={goodQuestionBuilderVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'Build a question a helper can answer' });

  const filled: [string, string][] = [
    ['Expected vs actual', 'The cart total should be 12.00, but it shows 10.00.'],
    ['Steps to reproduce', 'Open the cart, remove the scarf, read the total.'],
    ['Component', 'CartSummary'],
    ['Owner', 'Cart owns the item list and the total.'],
    ['Values', 'items has two rows before the remove and one after; total stays at 10.00.'],
    ['Order of events', 'The remove handler runs, then the total effect runs once.'],
    ['What you tried', 'Calculated the total during render; it was then correct.'],
  ];

  for (const [label, value] of filled) {
    fireEvent.change(screen.getByRole('textbox', { name: label }), {
      target: { value },
    });
  }

  // Nothing to copy before a question is built.
  const copy = screen.getByRole<HTMLButtonElement>('button', { name: 'Copy question' });
  expect(copy.disabled).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'Build question' }));
  expect(copy.disabled).toBe(false);

  const built = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Built question' });
  for (const [label, value] of filled) {
    expect(built.value).toContain(`${label}: ${value}`);
  }
});

it('the Bad vague question shows the questions-back list', async () => {
  render(<DemoLab Demo={vagueQuestionVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'A vague question gets a vague answer' });

  const questionsBack = screen.getByRole('region', { name: 'Questions back' });
  const questions = within(questionsBack).getAllByRole('listitem');
  expect(questions).toHaveLength(7);
  expect(questions[0].textContent).toBe(
    'What did you expect to happen, and what happens instead?',
  );

  fireEvent.click(screen.getByRole('button', { name: 'Send the vague question' }));
  const answer = screen.getByRole('region', { name: 'The vague answer' });
  expect(within(answer).getByText(/Try refreshing the page/)).toBeDefined();
});
