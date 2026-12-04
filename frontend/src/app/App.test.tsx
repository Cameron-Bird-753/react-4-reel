import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { App } from './App';

const tracks = ['Beginner', 'Intermediate', 'Advanced', 'Reading & Reviewing'];

it('shows the app heading and the four track names', () => {
  render(<App />);

  expect(screen.getByRole('heading', { level: 1, name: 'react-4-reel' }).textContent).toBe(
    'react-4-reel',
  );
  for (const track of tracks) {
    expect(screen.getByText(track).textContent).toBe(track);
  }
});
