// Demo tests for lesson b02 (docs/architecture/lesson-spec.md section 5): the
// Good variant makes a real copy, so titles and tag lists differ and both
// checks are false; the same-object variant renames both names; the shallow
// copy renames only the copy but still shares the tags array.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  b02Variants,
  goodTeamCardVariant,
  sameObjectVariant,
  shallowCopyVariant,
} from './variants';

const START_COPY = 'Click "Copy and rename" to copy the card.';

// The result <pre> that the click handler filled in.
function copyOutput(): string {
  return (
    screen.getByText(/original === copy:|original\.tags === copy\.tags:/).textContent ?? ''
  );
}

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('renders every b02 variant in DemoLab', async () => {
  for (const variant of b02Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount']} />);

    expect(await screen.findByText(START_COPY)).toBeTruthy();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good variant shows two different titles and tag lists, and false for both checks', async () => {
  render(<DemoLab Demo={goodTeamCardVariant.Demo} controls={['mount']} />);
  await screen.findByText(START_COPY);

  fireEvent.click(screen.getByRole('button', { name: 'Copy and rename' }));

  const text = copyOutput();
  expect(text).toContain('"title":"Dawn Watch"');
  expect(text).toContain('"title":"Dawn Watch (copy)"');
  expect(text).toContain('"tags":["ford","river"]');
  expect(text).toContain('"tags":["ford","river","night"]');
  expect(text).toContain('original === copy: false');
  expect(text).toContain('original.tags === copy.tags: false');
});

it('the Good variant compares numbers by value and objects by reference', async () => {
  render(<DemoLab Demo={goodTeamCardVariant.Demo} controls={['mount']} />);
  await screen.findByText(START_COPY);

  fireEvent.click(screen.getByRole('button', { name: 'Compare values' }));

  const text = screen.getByText(/first === second:/).textContent ?? '';
  expect(text).toContain('first === second: true');
  expect(text).toContain('left === right: false');
  expect(text).toContain('"title":"Dawn Watch"');
});

it('the same-object variant shows the new title on both names', async () => {
  render(<DemoLab Demo={sameObjectVariant.Demo} controls={['mount']} />);
  await screen.findByText(START_COPY);

  fireEvent.click(screen.getByRole('button', { name: 'Copy and rename' }));

  const text = copyOutput();
  expect(text.match(/"title":"Dawn Watch \(copy\)"/g)).toHaveLength(2);
  expect(text).not.toContain('"title":"Dawn Watch"');
  expect(text).toContain('original === copy: true');
});

it('the shallow-copy variant shows different titles but the same tags', async () => {
  render(<DemoLab Demo={shallowCopyVariant.Demo} controls={['mount']} />);
  await screen.findByText(START_COPY);

  fireEvent.click(screen.getByRole('button', { name: 'Copy and rename' }));

  const text = copyOutput();
  expect(text).toContain('"title":"Dawn Watch"');
  expect(text).toContain('"title":"Dawn Watch (copy)"');
  expect(text.match(/"tags":\["ford","river","night"\]/g)).toHaveLength(2);
  expect(text).toContain('original.tags === copy.tags: true');
});
