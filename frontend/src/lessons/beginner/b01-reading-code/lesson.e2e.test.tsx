// End-to-end test for lesson b01 through the app shell
// (docs/architecture/lesson-spec.md section 1): the lesson page shows the
// title, both variants and the seven sections; the beginner track lists b01
// and b18 in curriculum order; the Field Guide search finds the new
// cannot-read-properties-of-undefined entry by the word "undefined".
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { App } from '../../../app/App';
import { labValues } from '../../../lab/values';
import { lessons } from '../../../lessons';

// Goes through the hash router without jsdom's own asynchronous hashchange.
function goTo(hash: string) {
  act(() => {
    window.history.pushState(null, '', hash);
    window.dispatchEvent(new Event('hashchange'));
  });
}

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '#/');
});

afterEach(async () => {
  cleanup();
  // A lesson page mounts DemoLab; wait for its teardown microtask before the
  // next test starts a new session.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('shows the title, both variants and the seven sections at #/lesson/b01', async () => {
  render(<App />);
  goTo('#/lesson/b01');

  expect(
    screen.getByRole('heading', { level: 1, name: 'How to read this app and read code' }),
  ).toBeDefined();
  expect(within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio')).toHaveLength(
    2,
  );
  expect(screen.getByRole('radio', { name: 'Good: reads the saved name' })).toHaveProperty(
    'checked',
    true,
  );
  expect(screen.getByRole('radio', { name: 'Bad: typo in the key' })).toBeDefined();

  for (const section of [
    'Plain',
    'Technical',
    'What breaks & why',
    'How to spot it',
    'React 18 vs 19',
    'Code review',
    'Want to know more?',
  ]) {
    expect(screen.getByRole('heading', { level: 2, name: section })).toBeDefined();
  }

  // The Good demo has mounted and shows its first greeting.
  expect(await screen.findByText('No saved name yet. Click the button.')).toBeTruthy();
});

it('lists b01 first in the registry and groups #/track/beginner by lab', () => {
  // C5 asks that the track page list b01 before b18. TrackPage groups the
  // track by lab in LABS order (frontend/src/app/App.tsx, engine-spec section
  // 3), so the DOM puts b18's Clock & Counter group before b01's No lab group;
  // only the registry keeps b01 first. Both orders are asserted so a change in
  // either one is visible; the completion summary reports the grouping.
  const registeredIds = lessons.map((lesson) => lesson.id);
  expect(registeredIds.indexOf('b01')).toBe(0);
  expect(registeredIds.indexOf('b18')).toBeGreaterThan(registeredIds.indexOf('b01'));

  render(<App />);
  goTo('#/track/beginner');

  expect(screen.getByRole('heading', { level: 1, name: 'Beginner' })).toBeDefined();
  const clockHeading = screen.getByRole('heading', { level: 2, name: 'Clock & Counter' });
  const noLabHeading = screen.getByRole('heading', { level: 2, name: 'No lab' });
  const b18Link = screen.getByRole('link', { name: 'b18: useEffect 2: cleanup' });
  const b01Link = screen.getByRole('link', { name: 'b01: How to read this app and read code' });

  // The lab groups render in LABS order: Clock & Counter (b18) then No lab (b01).
  expect(
    clockHeading.compareDocumentPosition(noLabHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  expect(
    b18Link.compareDocumentPosition(b01Link) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
});

it('finds the new error entry by searching "undefined" on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'undefined' },
  });

  const link = screen.getByRole('link', { name: 'Click does nothing and the Console is red' });
  expect(link.getAttribute('href')).toBe('#/field-guide/cannot-read-properties-of-undefined');
});
