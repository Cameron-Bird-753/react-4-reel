import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { getPracticeProgress } from '../app/practiceProgress';
import { DrillsPage } from './DrillsPage';
import { allDrills, drillsByCategory } from './drills';
import { dailyFive } from './daily';

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function dailyRegion(): HTMLElement {
  return screen.getByRole('region', { name: 'Daily five' });
}

function dailyIds(): string[] {
  return [...dailyRegion().querySelectorAll<HTMLElement>('[data-drill-id]')].map(
    (element) => element.dataset.drillId ?? '',
  );
}

function firstDailyCard(): { card: HTMLElement; drill: (typeof allDrills)[number] } {
  const card = dailyRegion().querySelector<HTMLElement>('[data-drill-id]');
  if (!card) {
    throw new Error('no daily drill card');
  }
  const drill = allDrills.find((candidate) => candidate.id === card.dataset.drillId);
  if (!drill) {
    throw new Error('daily drill is not in the registry');
  }
  return { card, drill };
}

function answer(drill: (typeof allDrills)[number], choiceIndex: number, card: HTMLElement) {
  fireEvent.click(within(card).getByRole('radio', { name: drill.choices[choiceIndex] }));
  fireEvent.click(within(card).getByRole('button', { name: 'Check' }));
}

it('shows five daily drills that stay the same for a fixed date', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 2, 4, 9, 0, 0));
  render(<DrillsPage />);

  const first = dailyIds();
  expect(first).toHaveLength(5);
  expect(new Set(first).size).toBe(5);
  expect(first).toEqual(dailyFive(allDrills, '2026-03-04').map((drill) => drill.id));

  cleanup();
  vi.setSystemTime(new Date(2026, 2, 4, 21, 30, 0));
  render(<DrillsPage />);

  expect(dailyIds()).toEqual(first);
});

it('shows Correct plus the why, links the entry and updates the solved count', () => {
  render(<DrillsPage />);
  const { card, drill } = firstDailyCard();

  answer(drill, drill.answer, card);

  const result = within(card).getByRole('status');
  expect(result.textContent).toContain('Correct.');
  expect(result.textContent).toContain(drill.why);
  expect(within(result).getByRole('link').getAttribute('href')).toBe(
    `#/field-guide/${drill.entryId}`,
  );
  expect(screen.getByText(`1 of ${allDrills.length} solved`)).toBeDefined();

  const stored = getPracticeProgress()[drill.id];
  expect(stored?.correct).toBe(true);
  expect(stored?.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});

it('shows Incorrect plus the why and leaves the solved count alone', () => {
  render(<DrillsPage />);
  const { card, drill } = firstDailyCard();
  const wrongIndex = (drill.answer + 1) % drill.choices.length;

  answer(drill, wrongIndex, card);

  const result = within(card).getByRole('status');
  expect(result.textContent).toContain('Incorrect.');
  expect(result.textContent).toContain(drill.why);
  expect(screen.getByText(`0 of ${allDrills.length} solved`)).toBeDefined();
  expect(getPracticeProgress()[drill.id]?.correct).toBe(false);
});

it('filters the drills by Field Guide category', () => {
  render(<DrillsPage />);

  fireEvent.click(screen.getByRole('button', { name: 'By category' }));
  const region = screen.getByRole('region', { name: 'By category' });
  fireEvent.change(within(region).getByRole('combobox', { name: 'Category' }), {
    target: { value: 'lists' },
  });

  expect(region.querySelectorAll('[data-drill-id]')).toHaveLength(drillsByCategory.lists.length);
  for (const drill of drillsByCategory.lists) {
    expect(within(region).getByText(drill.question)).toBeDefined();
  }

  fireEvent.click(screen.getByRole('button', { name: 'Daily five' }));
  expect(dailyIds()).toHaveLength(5);
});
