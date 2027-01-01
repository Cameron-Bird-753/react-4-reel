// Simulated services for the labs (docs/architecture/engine-spec.md section 8).
//
// Lessons must not use the network, but async races and cleanup bugs are part
// of the curriculum: `fakeApi` and `fakeSocket` behave like a slow backend with
// a controllable delay and a controllable failure rate. Both report themselves
// to the resource tracker as `request`/`subscription` while alive, so a
// pending request or an open socket shows up in the leaks panel.

import { getCurrentOwner } from './owner';
import { runUntracked, trackResource } from './resources';
import { labSettings } from './settings';

export type FakeApiOptions = {
  delayMs?: number;
  // When `random() < failRate` the request rejects instead of resolving.
  // `random` is injected so tests can force either branch.
  failRate?: number;
  signal?: AbortSignal;
  random?: () => number;
};

export type SocketMessage = {
  room: string;
  author: string;
  text: string;
  at: number;
};

export type FakeSocket = {
  subscribe: (listener: (message: SocketMessage) => void) => () => void;
};

// Invented role names, never real names (docs/architecture/lesson-spec.md
// section 5). The order is fixed so tests and demos stay reproducible.
export const socketAuthors = [
  'Design Lead',
  'QA Engineer',
  'Support Lead',
  'Product Owner',
  'Docs Editor',
] as const;

const socketTexts = [
  'Can someone check the latest build?',
  'The new screen looks good on my laptop.',
  'Reminder: review the plan before Friday.',
  'I pushed a fix for the empty list.',
  'Which lesson should we try next?',
];

const DEFAULT_SOCKET_INTERVAL_MS = 3000;

let messageCount = 0;

function nowMs(): number {
  return typeof performance === 'undefined' ? Date.now() : performance.now();
}

function abortError(path: string): DOMException {
  return new DOMException(`Request aborted: ${path}`, 'AbortError');
}

// Resolves with `fixtures[path]` after the delay, or rejects with
// `Error('Request failed: <path>')` when the injected `random()` says so.
// An `AbortSignal` rejects with an `AbortError` and clears the timer. While the
// request is pending it is one `request` resource in the tracker.
export function fakeApi<T>(
  path: string,
  options: FakeApiOptions,
  fixtures: Record<string, T>,
): Promise<T> {
  const { delayMs, failRate = 0, signal, random = Math.random } = options;
  const delay = delayMs ?? labSettings.get().networkDelayMs;

  if (signal?.aborted) {
    return Promise.reject(abortError(path));
  }

  // Only tracked from an effect (owner) or from an event inside the demo
  // container, the same rule as the timers and listeners.
  const request = trackResource('request', `request ${path}`, getCurrentOwner());

  return new Promise<T>((resolve, reject) => {
    let settled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let onAbort = () => {};

    const finish = () => {
      if (settled) {
        return;
      }
      settled = true;
      if (timer !== null) {
        const handle = timer;
        timer = null;
        // The service's own timer must not appear as a tracked timeout.
        runUntracked(() => clearTimeout(handle));
      }
      signal?.removeEventListener('abort', onAbort);
      request?.stop();
    };

    const fail = (error: Error) => {
      finish();
      reject(error);
    };

    onAbort = () => {
      fail(abortError(path));
    };

    signal?.addEventListener('abort', onAbort);

    // The delay is a plain timer of the service, not a demo resource, so it
    // runs untracked even while a tracking session is active.
    timer = runUntracked(() =>
      setTimeout(() => {
        timer = null;
        if (settled) {
          return;
        }
        if (random() < failRate) {
          fail(new Error(`Request failed: ${path}`));
          return;
        }
        const fixture = fixtures[path];
        finish();
        resolve(fixture);
      }, delay),
    );
  });
}

// `subscribe` opens a tracked subscription that emits made-up messages on its
// own interval; the returned function clears the interval and stops the
// record. Calling it twice is harmless.
export function fakeSocket(
  room: string,
  options: { intervalMs?: number } = {},
): FakeSocket {
  const intervalMs = options.intervalMs ?? DEFAULT_SOCKET_INTERVAL_MS;

  return {
    subscribe(listener) {
      const subscription = trackResource(
        'subscription',
        `socket room ${room}`,
        getCurrentOwner(),
        () => runUntracked(() => clearInterval(handle)),
      );
      const handle = runUntracked(() =>
        setInterval(() => {
          const index = messageCount;
          messageCount += 1;
          listener({
            room,
            author: socketAuthors[index % socketAuthors.length],
            text: socketTexts[index % socketTexts.length],
            at: nowMs(),
          });
        }, intervalMs),
      );

      let subscribed = true;
      return () => {
        if (!subscribed) {
          return;
        }
        subscribed = false;
        runUntracked(() => clearInterval(handle));
        subscription?.stop();
      };
    },
  };
}
