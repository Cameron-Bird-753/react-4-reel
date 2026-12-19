import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { SandboxConsole, type ConsoleLine } from './SandboxConsole';

afterEach(cleanup);

it('shows the level word and the text of every line', () => {
  const lines: ConsoleLine[] = [
    { level: 'log', text: 'hello' },
    { level: 'warn', text: 'careful' },
    { level: 'error', text: 'broken' },
  ];
  render(<SandboxConsole lines={lines} onClear={() => {}} />);
  const items = within(screen.getByRole('log')).getAllByRole('listitem');
  expect(items.map((item) => item.textContent)).toEqual(['log hello', 'warn careful', 'error broken']);
});

it('keeps the last 200 lines and says how many are hidden', () => {
  const lines: ConsoleLine[] = Array.from({ length: 205 }, (_, i) => ({ level: 'log', text: `line ${i}` }));
  render(<SandboxConsole lines={lines} onClear={() => {}} />);
  const items = within(screen.getByRole('log')).getAllByRole('listitem');
  expect(items).toHaveLength(200);
  expect(items[0].textContent).toBe('log line 5');
  expect(items[199].textContent).toBe('log line 204');
  expect(screen.getByText('5 older lines hidden')).toBeTruthy();
});

it('shows no hidden note at 200 lines or fewer', () => {
  const lines: ConsoleLine[] = Array.from({ length: 200 }, (_, i) => ({ level: 'log', text: `line ${i}` }));
  render(<SandboxConsole lines={lines} onClear={() => {}} />);
  expect(screen.queryByText(/older lines hidden/)).toBeNull();
});

it('shows the empty text', () => {
  render(<SandboxConsole lines={[]} onClear={() => {}} />);
  expect(screen.getByText('No console output yet.')).toBeTruthy();
});

it('calls onClear from the Clear console button', () => {
  const onClear = vi.fn();
  render(<SandboxConsole lines={[{ level: 'log', text: 'x' }]} onClear={onClear} />);
  fireEvent.click(screen.getByRole('button', { name: 'Clear console' }));
  expect(onClear).toHaveBeenCalledTimes(1);
});

it('shows HTML-looking text as text', () => {
  const { container } = render(<SandboxConsole lines={[{ level: 'log', text: '<b>x</b>' }]} onClear={() => {}} />);
  expect(screen.getByText('<b>x</b>')).toBeTruthy();
  expect(container.querySelector('b')).toBeNull();
});
