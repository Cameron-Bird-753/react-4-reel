import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { LearnMore } from './LearnMore';

const originalClipboard = Object.getOwnPropertyDescriptor(window.navigator, 'clipboard');

function setClipboard(value: unknown) {
  Object.defineProperty(window.navigator, 'clipboard', { configurable: true, value });
}

afterEach(() => {
  cleanup();
  if (originalClipboard) {
    Object.defineProperty(window.navigator, 'clipboard', originalClipboard);
  } else {
    Reflect.deleteProperty(window.navigator, 'clipboard');
  }
});

const prompt = 'I am learning React (beginner level). Explain effect cleanup to me.';

it('shows the prompt in a read-only block', () => {
  render(<LearnMore prompt={prompt} />);

  const textarea = screen.getByRole('textbox', { name: 'Prompt text' }) as HTMLTextAreaElement;
  expect(textarea.value).toBe(prompt);
  expect(textarea.readOnly).toBe(true);
});

it('copies the prompt with navigator.clipboard.writeText', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  setClipboard({ writeText });

  render(<LearnMore prompt={prompt} />);
  fireEvent.click(screen.getByRole('button', { name: 'Copy prompt' }));

  await waitFor(() => expect(writeText).toHaveBeenCalledWith(prompt));
  expect(screen.queryByText('Press Ctrl+C')).toBeNull();
});

it('selects the text and shows Press Ctrl+C when the clipboard fails', async () => {
  const writeText = vi.fn().mockRejectedValue(new Error('clipboard denied'));
  setClipboard({ writeText });

  render(<LearnMore prompt={prompt} />);
  fireEvent.click(screen.getByRole('button', { name: 'Copy prompt' }));

  expect(await screen.findByText('Press Ctrl+C')).toBeDefined();
  const textarea = screen.getByRole('textbox', { name: 'Prompt text' }) as HTMLTextAreaElement;
  expect(textarea.selectionStart).toBe(0);
  expect(textarea.selectionEnd).toBe(prompt.length);
});

it('shows the same fallback when the clipboard is unavailable', async () => {
  setClipboard(undefined);

  render(<LearnMore prompt={prompt} />);
  fireEvent.click(screen.getByRole('button', { name: 'Copy prompt' }));

  expect(await screen.findByText('Press Ctrl+C')).toBeDefined();
});
