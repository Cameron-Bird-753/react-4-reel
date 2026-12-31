// Demo tests for lesson i02 (docs/architecture/lessons-m13-spec.md section i02
// Tests): the Good totals cost one render per change, the sync-with-effect
// variant costs two renders and grows the stale-total counter, and the effect
// chain costs four renders for one click. StrictMode's dev-only second render
// call is filtered out, so the counts are real render passes.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { resetUiPrefs, setUiPrefs } from '../../../app/uiPrefs';
import { labBus } from '../../../lab/bus';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  effectChainVariant,
  goodCartTotalsVariant,
  i02Variants,
  syncWithEffectVariant,
} from './variants';

const CONTROLS = ['mount', 'strict', 'step'] as const;

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  resetUiPrefs();
  window.localStorage.clear();
});

// StrictMode calls a component twice per render pass in development; the
// second call is marked devRerun. Count the real passes only.
function realRenders(comp: string): number {
  return labBus
    .getEvents()
    .filter((event) => event.kind === 'render' && event.comp === comp && !event.devRerun)
    .length;
}

function staleCounter(): number {
  const text = screen.getByText(/^Old total was on screen: \d+ times$/).textContent ?? '';
  return Number(text.match(/\d+/)?.[0] ?? '0');
}

it('renders every i02 variant in DemoLab', async () => {
  for (const variant of i02Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={[...CONTROLS]} />);

    expect(await screen.findByRole('heading', { level: 3 })).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good totals cost one render per change', async () => {
  render(<DemoLab Demo={goodCartTotalsVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Cart totals' });

  expect(screen.getByText('Subtotal: $12')).toBeDefined();
  expect(screen.getByText('Free shipping: no, $28 to go')).toBeDefined();

  const before = realRenders('CartTotals');
  fireEvent.click(screen.getByRole('button', { name: 'Add teapot' }));

  expect(await screen.findByText('Subtotal: $40')).toBeDefined();
  // The totals are calculated during render, so the change is one render.
  expect(realRenders('CartTotals') - before).toBe(1);
  expect(screen.getByText('Free shipping: yes')).toBeDefined();
});

it('the sync-with-effect variant renders twice and grows the stale-total counter', async () => {
  render(<DemoLab Demo={syncWithEffectVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Cart totals (an effect keeps a copy)' });

  expect(screen.getByText('Total (state copy): $12')).toBeDefined();
  expect(staleCounter()).toBe(0);

  const before = realRenders('SyncWithEffect');
  fireEvent.click(screen.getByRole('button', { name: 'Add teapot' }));

  expect(await screen.findByText('Total (state copy): $40')).toBeDefined();
  // One render with the old total, then the effect's setState and a second one.
  expect(realRenders('SyncWithEffect') - before).toBe(2);
  expect(staleCounter()).toBeGreaterThan(0);
});

it('the effect-chain variant renders four times for one click', async () => {
  render(<DemoLab Demo={effectChainVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Effect chain' });

  expect(screen.getByText('Label (effect 3): chain of 1')).toBeDefined();

  const before = realRenders('EffectChain');
  fireEvent.click(screen.getByRole('button', { name: 'Add one' }));

  expect(await screen.findByText('Label (effect 3): chain of 3')).toBeDefined();
  // The click, then one render for each of the three effects.
  expect(realRenders('EffectChain') - before).toBe(4);
});

it('the stale-total counter counts one per click with StrictMode off and on', async () => {
  for (const strictMode of [false, true]) {
    setUiPrefs({ strictMode });
    const view = render(<DemoLab Demo={syncWithEffectVariant.Demo} controls={[...CONTROLS]} />);
    await screen.findByText('Total (state copy): $12');

    fireEvent.click(screen.getByRole('button', { name: 'Add teapot' }));
    await screen.findByText('Total (state copy): $40');
    expect(staleCounter()).toBe(1);

    fireEvent.click(screen.getByRole('button', { name: 'Add trowel' }));
    await screen.findByText('Total (state copy): $49');
    expect(staleCounter()).toBe(2);

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});
