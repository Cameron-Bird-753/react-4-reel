import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { StrictMode } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { SandboxFrame, type SandboxEvent } from './SandboxFrame';

const TAG = 'r4r-sandbox';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function setup(options: { strict?: boolean } = {}) {
  const onEvent = vi.fn<(event: SandboxEvent) => void>();
  const element = <SandboxFrame runId="run-1" script="go()" onEvent={onEvent} />;
  const view = render(options.strict ? <StrictMode>{element}</StrictMode> : element);
  const iframe = view.container.querySelector('iframe') as HTMLIFrameElement;
  const frameWindow = iframe.contentWindow as Window;
  const post = vi.spyOn(frameWindow, 'postMessage').mockImplementation(() => {});
  function send(data: unknown, source: MessageEventSource | null = frameWindow) {
    act(() => {
      window.dispatchEvent(new MessageEvent('message', { data, source }));
    });
  }
  return { onEvent, iframe, post, send, view };
}

it('renders a locked iframe with a srcdoc and no src', () => {
  const { iframe } = setup();
  expect(iframe.getAttribute('sandbox')).toBe('allow-scripts allow-forms');
  expect(iframe.getAttribute('srcdoc')).toContain('Content-Security-Policy');
  expect(iframe.hasAttribute('src')).toBe(false);
  expect(iframe.hasAttribute('allow')).toBe(false);
});

it('posts the run message once after ready', () => {
  const { send, post } = setup();
  send({ source: TAG, runId: null, type: 'ready' });
  send({ source: TAG, runId: null, type: 'ready' });
  expect(post).toHaveBeenCalledTimes(1);
  expect(post).toHaveBeenCalledWith({ source: TAG, type: 'run', runId: 'run-1', script: 'go()' }, '*');
});

it('posts once under StrictMode too', () => {
  const { send, post } = setup({ strict: true });
  send({ source: TAG, runId: null, type: 'ready' });
  expect(post).toHaveBeenCalledTimes(1);
});

it('ignores another source and another run id', () => {
  const { send, post, onEvent } = setup();
  send({ source: TAG, runId: null, type: 'ready' }, window);
  send({ source: TAG, runId: null, type: 'ready' }, null);
  expect(post).not.toHaveBeenCalled();
  send({ source: TAG, runId: null, type: 'ready' });
  send({ source: TAG, runId: 'other', type: 'ran' });
  expect(onEvent).not.toHaveBeenCalled();
});

it('passes console messages on and stops the timer on ran', () => {
  const { send, onEvent } = setup();
  send({ source: TAG, runId: null, type: 'ready' });
  send({ source: TAG, runId: 'run-1', type: 'console', level: 'warn', text: 'hi' });
  send({ source: TAG, runId: 'run-1', type: 'ran' });
  act(() => {
    vi.advanceTimersByTime(6000);
  });
  expect(onEvent.mock.calls.map(([event]) => event)).toEqual([
    { type: 'console', level: 'warn', text: 'hi' },
    { type: 'ran' },
  ]);
});

it('passes an error with its component stack and stops the timer', () => {
  const { send, onEvent } = setup();
  send({ source: TAG, runId: null, type: 'ready' });
  send({ source: TAG, runId: 'run-1', type: 'error', message: 'boom', componentStack: 'at App' });
  act(() => {
    vi.advanceTimersByTime(6000);
  });
  expect(onEvent.mock.calls.map(([event]) => event)).toEqual([
    { type: 'error', message: 'boom', componentStack: 'at App' },
  ]);
});

it('sends timeout after 5 seconds without ran or error', () => {
  const { send, onEvent } = setup();
  send({ source: TAG, runId: null, type: 'ready' });
  act(() => {
    vi.advanceTimersByTime(4999);
  });
  expect(onEvent).not.toHaveBeenCalled();
  act(() => {
    vi.advanceTimersByTime(1);
  });
  expect(onEvent).toHaveBeenCalledWith({ type: 'timeout' });
});

it('sends left once on a second load, stops the timer and posts no more', () => {
  const { send, onEvent, iframe, post } = setup();
  // jsdom does not load srcdoc documents in these tests, so both loads are ours.
  fireEvent.load(iframe);
  send({ source: TAG, runId: null, type: 'ready' });
  expect(post).toHaveBeenCalledTimes(1);
  fireEvent.load(iframe);
  fireEvent.load(iframe);
  expect(onEvent.mock.calls.map(([event]) => event)).toEqual([{ type: 'left' }]);
  act(() => {
    vi.advanceTimersByTime(6000);
  });
  expect(onEvent).toHaveBeenCalledTimes(1);
  send({ source: TAG, runId: 'run-1', type: 'console', level: 'log', text: 'late' });
  expect(onEvent).toHaveBeenCalledTimes(1);
});

it('does not post after left even when ready arrives later', () => {
  const { send, iframe, post } = setup();
  fireEvent.load(iframe);
  fireEvent.load(iframe);
  send({ source: TAG, runId: null, type: 'ready' });
  expect(post).not.toHaveBeenCalled();
});

it('removes its listener and timer on unmount', () => {
  const { send, onEvent, view } = setup();
  send({ source: TAG, runId: null, type: 'ready' });
  view.unmount();
  act(() => {
    vi.advanceTimersByTime(6000);
  });
  send({ source: TAG, runId: 'run-1', type: 'ran' });
  expect(onEvent).not.toHaveBeenCalled();
});

it('asks for the render map only while the page shows it', () => {
  const { send, post, onEvent, view } = setup();
  const show = (watchMap: boolean) =>
    view.rerender(<SandboxFrame runId="run-1" script="go()" watchMap={watchMap} onEvent={onEvent} />);
  show(true);
  // Not before the frame has its script.
  expect(post).not.toHaveBeenCalled();
  send({ source: TAG, runId: null, type: 'ready' });
  expect(post.mock.calls.map(([message]) => (message as { type: string }).type)).toEqual(['run', 'watch']);
  show(false);
  expect(post).toHaveBeenLastCalledWith({ source: TAG, type: 'watch', on: false }, '*');

  // A map that is not in order comes out as null, never as it was sent.
  send({ source: TAG, runId: 'run-1', type: 'map', map: { nodes: 'x' } });
  expect(onEvent).toHaveBeenLastCalledWith({ type: 'map', map: null });
});
