// Demo tests for lesson a09 (docs/architecture/lessons-m16-spec.md section a09
// Tests): the Good dialog has the dialog role and its name, moves focus into
// the first field, traps Tab in both directions and returns focus to the
// opener; a click inside the dialog reaches the React parent but does not close
// it. The outside-click variant closes on an inside click, the wrong result.
// The plain-div variant has no dialog role and never moves focus.
// user-event is used because the focus assertions need real Tab and Escape key
// events, and it wraps every event in act.
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  a09Variants,
  goodWidgetDialogVariant,
  noDialogSemanticsVariant,
  outsideClickClosesVariant,
} from './variants';

const CONTROLS = ['mount', 'strict'] as const;

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('renders every a09 variant in DemoLab', async () => {
  for (const variant of a09Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={[...CONTROLS]} />);

    expect(await screen.findByRole('heading', { level: 3 })).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good dialog has role and name, traps Tab and returns focus; an inside click bubbles to the card', async () => {
  const user = userEvent.setup();
  render(<goodWidgetDialogVariant.Demo />);

  const opener = screen.getByRole('button', { name: 'Open widget settings' });
  await user.click(opener);

  // The dialog role and its accessible name come from role="dialog" and
  // aria-labelledby pointing at the visible title.
  const dialog = screen.getByRole('dialog', { name: 'Widget settings' });
  const titleField = screen.getByRole('textbox', { name: 'Widget title' });
  const save = screen.getByRole('button', { name: 'Save' });

  // Focus moves to the first field after the commit that opened the dialog.
  expect(document.activeElement).toBe(titleField);
  expect(dialog.contains(document.activeElement)).toBe(true);

  // Tab from the last control wraps to the first; Shift+Tab from the first
  // wraps to the last, so focus never leaves the dialog.
  save.focus();
  await user.tab();
  expect(document.activeElement).toBe(titleField);
  await user.tab({ shift: true });
  expect(document.activeElement).toBe(save);

  // The portal node is a DOM sibling of the card, not a descendant, yet the
  // click below still reaches the card's React handler.
  const card = screen.getByTestId('settings-card');
  expect(card.contains(dialog)).toBe(false);

  await user.click(
    screen.getByText(/Choose how the widget behaves\. This text is inside the dialog\./),
  );
  expect(
    await screen.findByText(/React sent it up the React tree, not the DOM tree/),
  ).toBeDefined();
  expect(screen.getByRole('dialog', { name: 'Widget settings' })).toBeDefined();

  // The click on plain text left focus on the dialog, so Escape still reaches
  // it; focus then returns to the button that opened the dialog.
  expect(document.activeElement).toBe(dialog);
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).toBeNull();
  await waitFor(() => expect(document.activeElement).toBe(opener));
});

it('the outside-click demo closes the dialog on a click inside it', async () => {
  const user = userEvent.setup();
  render(<outsideClickClosesVariant.Demo />);

  await user.click(screen.getByRole('button', { name: 'Open widget settings' }));
  expect(screen.getByRole('dialog', { name: 'Widget settings' })).toBeDefined();

  await user.click(
    screen.getByText(/Click this sentence inside the dialog\. It should not close it\./),
  );

  // The wrong result: one click inside the dialog closed it.
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(await screen.findByText(/outside-click check saw a click outside/)).toBeDefined();
});

it('the plain-div overlay has no dialog role and never moves focus', async () => {
  const user = userEvent.setup();
  render(<noDialogSemanticsVariant.Demo />);

  const opener = screen.getByRole('button', { name: 'Open widget settings' });
  await user.click(opener);

  expect(screen.getByTestId('plain-overlay')).toBeDefined();
  // The wrong result: nothing in the accessibility tree says a dialog opened.
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(document.querySelector('[aria-modal]')).toBeNull();
  // And focus is still on the button behind the overlay.
  expect(document.activeElement).toBe(opener);
});
