// Demo tests for lesson i04 (docs/architecture/lessons-m13-spec.md section i04
// Tests): with user-event, the Good dialog moves focus to the first field,
// traps Tab, closes on Escape and returns focus to the opener; the
// no-focus-return dialog leaves focus on body; the ref counter still shows 0
// after clicks. The ref-read-in-render demo catches its own null read.
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  goodEditDialogVariant,
  i04Variants,
  noFocusReturnVariant,
  refInsteadOfStateVariant,
  refReadInRenderVariant,
} from './variants';

const CONTROLS = ['mount', 'strict'] as const;

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('renders every i04 variant in DemoLab', async () => {
  for (const variant of i04Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={[...CONTROLS]} />);

    expect(await screen.findByRole('heading', { level: 3 })).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good dialog focuses the first field, traps Tab, closes on Escape and returns focus', async () => {
  const user = userEvent.setup();
  render(<goodEditDialogVariant.Demo />);

  const opener = screen.getByRole('button', { name: 'Edit product' });
  await user.click(opener);

  const dialog = screen.getByRole('dialog', { name: 'Edit product' });
  const firstField = screen.getByRole('textbox', { name: 'Product name' });
  const save = screen.getByRole('button', { name: 'Save' });

  // Focus moves to the first field after the commit that opened the dialog.
  expect(document.activeElement).toBe(firstField);
  expect(dialog.contains(document.activeElement)).toBe(true);

  // Tab from the last control wraps to the first, so focus never leaves.
  save.focus();
  await user.tab();
  expect(document.activeElement).toBe(firstField);

  // Shift+Tab from the first control wraps to the last.
  await user.tab({ shift: true });
  expect(document.activeElement).toBe(save);

  // Escape closes the dialog and puts focus back on the button that opened it.
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).toBeNull();
  await waitFor(() => expect(document.activeElement).toBe(opener));
});

it('the no-focus-return dialog leaves focus on body after it closes', async () => {
  const user = userEvent.setup();
  render(<noFocusReturnVariant.Demo />);

  await user.click(screen.getByRole('button', { name: 'Edit product' }));
  expect(screen.getByRole('dialog', { name: 'Edit product' })).toBeDefined();

  await user.click(screen.getByRole('button', { name: 'Close' }));

  expect(screen.queryByRole('dialog')).toBeNull();
  // Nothing restores focus, so the page body holds it again.
  await waitFor(() => expect(document.activeElement).toBe(document.body));
});

it('the ref counter screen shows 0 after clicks, because a ref change does not re-render', async () => {
  const user = userEvent.setup();
  render(<refInsteadOfStateVariant.Demo />);

  const add = screen.getByRole('button', { name: 'Add one' });
  await user.click(add);
  await user.click(add);

  expect(screen.getByText('Clicks: 0')).toBeDefined();
});

it('the ref-read-in-render demo catches the null read and shows the error', () => {
  render(<refReadInRenderVariant.Demo />);

  const error = screen.getByRole('alert');
  expect(error.textContent).toContain('null');
});
