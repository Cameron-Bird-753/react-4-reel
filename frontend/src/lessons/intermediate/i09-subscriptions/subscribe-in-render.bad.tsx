// Lesson i09, Bad variant 2: the component subscribes during render. The
// subscription is a side effect, so every render opens another socket; in
// StrictMode React renders twice, and each delivered message sets state and
// renders again, opening more sockets. A module-level guard stops the demo
// after 20 subscriptions and shows "Stopped: subscribing in render"
// (docs/architecture/lessons-m14-spec.md sections 0 and i09).
import { useRef, useState } from '@lab/react';
import { fakeSocket } from '../../../lab/services';

export const SUBSCRIBE_IN_RENDER_INTERVAL_MS = 1000;

const ROOM = 'the north wall';
const SUBSCRIPTION_LIMIT = 20;

// Module level, so the count survives a render that React throws away.
// `resetGuard` runs when the demo mounts, before its children render.
let openSubscriptions: Array<() => void> = [];
let openedCount = 0;
let stopped = false;

function stopEverything() {
  for (const unsubscribe of openSubscriptions) {
    unsubscribe();
  }
  openSubscriptions = [];
  stopped = true;
}

function resetGuard() {
  for (const unsubscribe of openSubscriptions) {
    unsubscribe();
  }
  openSubscriptions = [];
  openedCount = 0;
  stopped = false;
}

function RenderSubscriptionFeed() {
  const [messages, setMessages] = useState<string[]>([]);
  const mounted = useRef(false);

  // A fresh mount starts a fresh count, even after an earlier test or visit
  // stopped the demo.
  if (!mounted.current) {
    mounted.current = true;
    resetGuard();
  }

  if (!stopped) {
    const socket = fakeSocket(ROOM, {
      intervalMs: SUBSCRIBE_IN_RENDER_INTERVAL_MS,
    });
    // bad: subscribing is a side effect, and this line runs during render, not
    // in an effect. Each render opens one more socket.
    const unsubscribe = socket.subscribe((message) => {
      setMessages((current) => [...current.slice(-4), message.text]);
    });
    openSubscriptions.push(unsubscribe);
    openedCount += 1;

    if (openedCount >= SUBSCRIPTION_LIMIT) {
      stopEverything();
    }
  }

  return (
    <div>
      <h3>A subscription opened during render</h3>
      <p>
        The socket is opened in the component body, so every render adds
        another subscription. Each delivered message sets state, which renders
        again and opens more sockets, until the demo stops itself.
      </p>
      <p>Subscriptions opened: {openedCount}</p>
      {stopped ? (
        <p role="status">Stopped: subscribing in render</p>
      ) : (
        <p>Still subscribing; wait for the next message.</p>
      )}
      <ul aria-label="Render subscriptions">
        {messages.map((text, index) => (
          <li key={`${index}-${text}`}>{text}</li>
        ))}
      </ul>
    </div>
  );
}

export function SubscribeInRender() {
  return (
    <div>
      <p>
        Nothing here subscribes from an effect: the call is in the render body,
        where it does not belong.
      </p>
      <RenderSubscriptionFeed />
    </div>
  );
}
