import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { CycleLinks, cycleStepTitles, stepsInCycleOrder } from './CycleLinks';

afterEach(cleanup);

it('renders one link per step in cycle order, whatever order the table lists', () => {
  render(<CycleLinks steps={['effects', 'trigger', 'render']} />);

  const links = screen.getAllByRole('link');
  expect(links.map((link) => link.textContent)).toEqual(['Trigger', 'Render', 'Effects']);
  expect(links.map((link) => link.getAttribute('href'))).toEqual([
    '#/react-cycle?step=trigger',
    '#/react-cycle?step=render',
    '#/react-cycle?step=effects',
  ]);
});

it('builds the Technical summary from the cycle titles and the guide link', () => {
  expect(cycleStepTitles(['effects', 'trigger'])).toBe('Trigger -> Effects');

  render(<CycleLinks steps={['commit', 'paint']} variant="fits" />);

  expect(screen.getByText(/Where this fits:/).textContent).toBe(
    'Where this fits: Commit -> Paint. See How React updates for each step.',
  );
  expect(screen.getByRole('link', { name: 'How React updates' }).getAttribute('href')).toBe(
    '#/react-cycle',
  );
});

it('renders nothing when the lesson or concept is outside the map', () => {
  const { container } = render(<CycleLinks steps={[]} />);

  expect(container.innerHTML).toBe('');
});

it('keeps only the steps it was given, once each', () => {
  expect(stepsInCycleOrder(['paint', 'trigger', 'paint'])).toEqual(['trigger', 'paint']);
});
