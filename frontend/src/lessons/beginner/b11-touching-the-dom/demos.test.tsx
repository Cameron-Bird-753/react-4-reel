// Demo tests for lesson b11 (docs/architecture/lesson-spec.md section 5):
// the Good panel moves focus into its input when it opens; the react-overwrites
// variant writes "Done!" and red by hand, and one counter click makes React
// write "Clicked 1 times" again while the colour stays red; the class-toggle
// drift variant shows "Closed" while the panel class says it is open. The
// remove-node variant reports a commit error, so the tests silence React's
// console.error and restore it afterwards.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  b11Variants,
  classToggleDriftVariant,
  goodPanelVariant,
  reactOverwritesVariant,
  removeReactNodeVariant,
} from './variants';

beforeEach(() => {
  // React 19 reports an error caught by a boundary with console.error; the demo
  // shows its own box, so keep the test output quiet.
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  vi.restoreAllMocks();
});

it('renders every b11 variant in DemoLab', async () => {
  for (const variant of b11Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount', 'strict']} />);

    await waitFor(() =>
      expect(screen.getAllByRole('heading', { level: 3 }).length).toBeGreaterThan(0),
    );

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good panel moves focus into its input when it opens', async () => {
  render(<DemoLab Demo={goodPanelVariant.Demo} controls={['mount', 'strict']} />);
  await screen.findByRole('heading', { name: 'State drives the panel' });

  fireEvent.click(screen.getByRole('button', { name: 'Open panel' }));

  const input = screen.getByRole('textbox', { name: 'Name on the badge' });
  expect(document.activeElement).toBe(input);
  expect(screen.getByText('Panel: open')).toBeDefined();
  expect(screen.getByRole('button', { name: 'Close panel' })).toBeDefined();
});

it('the react-overwrites variant rewrites the label text but keeps the colour', async () => {
  render(<DemoLab Demo={reactOverwritesVariant.Demo} controls={['mount', 'strict']} />);
  await screen.findByRole('heading', { name: 'React overwrites your change' });

  fireEvent.click(screen.getByRole('button', { name: 'Make red' }));

  const label = document.getElementById('b11-counter-label');
  expect(label?.textContent).toBe('Done!');
  expect(label?.style.color).toBe('red');

  fireEvent.click(screen.getByRole('button', { name: 'Click counter' }));

  // React wrote its own output again; the style was never its output, so it stays.
  expect(screen.getByText('Clicked 1 times')).toBeDefined();
  expect(label?.style.color).toBe('red');
});

it('the remove-react-node variant reports the commit error without crashing the page', async () => {
  render(<DemoLab Demo={removeReactNodeVariant.Demo} controls={['mount', 'strict']} />);
  await screen.findByRole('heading', { name: 'Remove a React-owned node' });

  fireEvent.click(screen.getByRole('button', { name: 'Remove banner' }));
  expect(screen.queryByText('Free delivery this week')).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: 'Hide banner' }));

  // The boundary (or, if jsdom does not route the commit error to it, the
  // Console) shows what happened; either way the demo heading stays up.
  await waitFor(() => {
    const box = screen.queryByRole('alert');
    const reported = box !== null || vi.mocked(console.error).mock.calls.length > 0;
    expect(reported).toBe(true);
  });
  expect(screen.getByRole('heading', { name: 'Remove a React-owned node' })).toBeDefined();
});

it('the class-toggle-drift variant shows "Closed" while the panel class is open', async () => {
  render(<DemoLab Demo={classToggleDriftVariant.Demo} controls={['mount', 'strict']} />);
  await screen.findByRole('heading', { name: 'Class toggle drift' });

  fireEvent.click(screen.getByRole('button', { name: 'Toggle panel' }));

  const panel = document.getElementById('b11-drift-panel');
  expect(panel?.classList.contains('open')).toBe(true);
  // The state the label reads never changed, so the label and the panel disagree.
  expect(screen.getByText('Panel: Closed')).toBeDefined();
});
