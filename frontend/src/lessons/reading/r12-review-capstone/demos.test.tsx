// Demo tests for lesson r12 (docs/architecture/lessons-m11-spec.md section r12
// Tests): the Good review lists the model review items and records a finding by
// Field Guide category, and the Bad viewer reveals the ten seeded issues with
// their Field Guide links and marks the line of a revealed issue.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  reviewedCodebaseVariant,
  r12Variants,
  tenSeededIssuesVariant,
} from './variants';

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('renders every r12 variant in DemoLab', async () => {
  for (const variant of r12Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount']} />);

    expect(
      await screen.findByRole('heading', {
        name:
          variant.kind === 'good'
            ? 'Review the Shop + Chat code base'
            : 'Ten seeded issues in one code base',
      }),
    ).toBeDefined();
    expect(screen.getByRole('region', { name: 'File viewer' })).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good model review lists ten findings with Field Guide links', async () => {
  render(<DemoLab Demo={reviewedCodebaseVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'Review the Shop + Chat code base' });

  const review = screen.getByRole('region', { name: 'Model review' });
  expect(within(review).getAllByRole('listitem')).toHaveLength(10);

  // Each item is revealed per item; opening one shows its cause and fix.
  fireEvent.click(within(review).getByText('A second owner for the cart count'));
  expect(within(review).getByText(/Two owners, one value/)).toBeDefined();
  const link = within(review).getByRole('link', {
    name: /Field Guide entry: A second owner for the cart count/,
  });
  expect(link.getAttribute('href')).toBe('#/field-guide/two-places-different-values');
});

it('the Good review form records a finding by Field Guide category', async () => {
  render(<DemoLab Demo={reviewedCodebaseVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'Review the Shop + Chat code base' });

  fireEvent.change(screen.getByLabelText('File for the finding'), {
    target: { value: 'src/chat/LiveTicker.tsx' },
  });
  fireEvent.change(screen.getByLabelText('Field Guide category'), {
    target: { value: 'effects' },
  });
  fireEvent.change(screen.getByLabelText('Finding'), {
    target: { value: 'The interval has no cleanup; close the chat and it keeps ticking.' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Add finding' }));

  const yourReview = screen.getByRole('region', { name: 'Your review' });
  expect(
    within(yourReview).getByText(/The interval has no cleanup; close the chat and it keeps ticking\./),
  ).toBeDefined();
  expect(within(yourReview).getByText(/\(Effects and cleanup\)/)).toBeDefined();
  const added = within(yourReview).getByRole('listitem');
  expect(within(added).getByText('src/chat/LiveTicker.tsx')).toBeDefined();
});

it('the Bad viewer reveals ten issues with Field Guide links', async () => {
  render(<DemoLab Demo={tenSeededIssuesVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'Ten seeded issues in one code base' });

  expect(screen.queryByRole('region', { name: 'Seeded issues' })).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: 'Reveal all ten issues' }));

  const issues = screen.getByRole('region', { name: 'Seeded issues' });
  expect(within(issues).getAllByRole('listitem')).toHaveLength(10);
  const links = within(issues).getAllByRole('link');
  expect(links).toHaveLength(10);
  for (const link of links) {
    expect(link.getAttribute('href')?.startsWith('#/field-guide/')).toBe(true);
  }
  expect(
    within(issues)
      .getByRole('link', { name: /Field Guide entry: The list position used as a key/ })
      .getAttribute('href'),
  ).toBe('#/field-guide/typed-text-jumps-row');
});

it('the Bad viewer marks the line of a revealed issue', async () => {
  render(<DemoLab Demo={tenSeededIssuesVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'Ten seeded issues in one code base' });

  fireEvent.click(screen.getByRole('button', { name: 'Reveal the next issue' }));

  expect(screen.getByText('Revealed 1 of 10 issues.')).toBeDefined();
  const viewer = screen.getByRole('region', { name: 'File viewer' });
  expect(viewer.querySelector('mark')?.textContent).toContain(
    'const [count, setCount] = useState(0);',
  );
});
