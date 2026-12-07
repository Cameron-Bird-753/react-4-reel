// Demo tests for lesson r10 (docs/architecture/lessons-m11-spec.md section r10
// Tests): every node of the Good map opens its explanation, and the Bad viewer
// shows the two differing texts and explains React's hydration warning.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import { ECOSYSTEM_NODES } from './EcosystemMap.good';
import {
  goodEcosystemMapVariant,
  hydrationMismatchVariant,
  r10Variants,
} from './variants';

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('renders every r10 variant in DemoLab', async () => {
  for (const variant of r10Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount']} />);

    expect(
      await screen.findByRole('heading', {
        name:
          variant.kind === 'good'
            ? 'The ecosystem map'
            : 'The server text and the client text',
      }),
    ).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good map opens the explanation for every node', async () => {
  render(<DemoLab Demo={goodEcosystemMapVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'The ecosystem map' });

  for (const node of ECOSYSTEM_NODES) {
    fireEvent.click(screen.getByRole('button', { name: node.title }));

    const detail = screen.getByRole('region', { name: 'Node explanation' });
    expect(within(detail).getByRole('heading', { name: node.title })).toBeDefined();
    expect(within(detail).getByText(node.plain)).toBeDefined();
    for (const spot of node.spotIt) {
      expect(within(detail).getByText(spot)).toBeDefined();
    }
  }
});

it('the Bad viewer shows the server and client texts differ and explains the warning', async () => {
  render(<DemoLab Demo={hydrationMismatchVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'The server text and the client text' });

  const comparison = screen.getByRole('region', { name: 'Server and client text' });
  const serverText = comparison.querySelector('[data-text="server"]')?.textContent ?? '';
  const clientText = comparison.querySelector('[data-text="client"]')?.textContent ?? '';

  expect(serverText).toContain('09:00');
  expect(clientText).toContain('09:01');
  expect(serverText).not.toBe(clientText);
  expect(within(comparison).getByText(/The two texts differ/)).toBeDefined();

  const warning = screen.getByRole('region', { name: 'React hydration warning' });
  expect(
    within(warning).getByText(/Hydration failed because the server rendered text/),
  ).toBeDefined();
  expect(within(warning).getByText(/regenerates the tree on the client/)).toBeDefined();
});
