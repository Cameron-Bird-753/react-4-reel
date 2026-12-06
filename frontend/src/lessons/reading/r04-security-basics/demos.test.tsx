// Demo tests for lesson r04 (docs/architecture/lessons-m8-spec.md section r04
// Tests): the Good safe message shows the markup as text and creates no img
// element; the Bad inner-html demo reports the onerror handler it inserted; the
// Bad javascript: URL demo shows the href React replaced; the Bad secret
// variant shows the fake key in its bundle box. React logs some render errors
// with console.error, so the tests silence it and restore it afterwards.
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Variant } from '../../../engine/types';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  goodSafeMessageVariant,
  innerHtmlVariant,
  javascriptUrlVariant,
  r04Variants,
  secretInBundleVariant,
} from './variants';

const HEADINGS: Record<string, string> = {
  good: 'Safe message',
  'bad-inner-html': 'Messages with inner HTML',
  'bad-javascript-url': 'Javascript URL link',
  'bad-secret-in-bundle': 'Secret in the bundle',
};

beforeEach(() => {
  // React reports a render error caught by a boundary with console.error; these
  // demos keep the page up, so keep the test output quiet.
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  vi.restoreAllMocks();
});

function mount(variant: Variant) {
  render(<DemoLab Demo={variant.Demo} controls={['mount']} />);
}

it('renders every r04 variant in DemoLab', async () => {
  for (const variant of r04Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount']} />);

    expect(
      await screen.findByRole('heading', { name: HEADINGS[variant.id] }),
    ).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good safe message shows the markup as text and creates no img element', async () => {
  mount(goodSafeMessageVariant);
  await screen.findByText('The new screen is ready for a first look.');

  // The fixture message contains an <img ...>; as a React child it stays text.
  expect(screen.getByText('<img src="x" onerror="">')).toBeDefined();
  expect(document.querySelector('img')).toBeNull();

  // The fake request returns messages without a key; the key stays on the server.
  expect(screen.getByText(/API key: kept on the server/)).toBeDefined();

  // Only the https: URL becomes a link; the javascript: one does not.
  const link = screen.getByRole('link', { name: 'Open link' });
  expect(link.getAttribute('href')).toBe('https://example.test/demo-notes');
  expect(screen.getByText(/only https: links are made clickable/)).toBeDefined();
});

it('the Bad inner-html demo reports the onerror handler it inserted', async () => {
  mount(innerHtmlVariant);

  // The demo fills the status line after its effect has checked the DOM.
  await waitFor(() =>
    expect(screen.getByRole('status').textContent).toContain(
      'An element with an onerror handler was inserted',
    ),
  );
  expect(screen.getByRole('status').textContent).toContain(
    'code from the message would run',
  );
});

it('the Bad javascript: URL demo shows the href React replaced', async () => {
  mount(javascriptUrlVariant);

  // The demo reads the rendered href back; React 19 replaced the javascript: URL.
  // StrictMode now runs the effect cycle in the lab, so the effect sets the same
  // text twice (two Timeline lines); the demo's own <code> line is the one that
  // shows what the DOM got.
  const rendered = await screen.findByText(/React has blocked a javascript: URL/, {
    selector: 'code',
  });
  expect(rendered).toBeDefined();
  const link = screen.getByRole('link', { name: 'Open the message link' });
  expect(link.getAttribute('href')).toContain('React has blocked a javascript: URL');
});

it('the Bad secret-in-bundle demo shows the fake key in the bundle box', async () => {
  mount(secretInBundleVariant);

  const box = await screen.findByRole('region', {
    name: 'What anyone can read in the bundle',
  });
  expect(box.textContent).toContain('DEMO-KEY-not-real-0000');
});
