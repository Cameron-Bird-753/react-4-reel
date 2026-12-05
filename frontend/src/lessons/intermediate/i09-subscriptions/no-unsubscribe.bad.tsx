// Lesson i09, Bad variant 1: the room effect subscribes but never returns a
// cleanup. Switching rooms twice leaves the first two sockets open, so every
// message is delivered once per open subscription and the State & leaks panel
// shows the extra sockets (docs/architecture/lessons-m14-spec.md section i09).
import { useEffect, useState } from '@lab/react';
import { fakeSocket } from '../../../lab/services';

// The same fixed interval as the Good variant, so tests can advance time.
export const NO_UNSUBSCRIBE_INTERVAL_MS = 1000;

const ROOMS = ['the north wall', 'the gatehouse', 'the kitchens'];

type LeakedMessage = {
  id: number;
  room: string;
  author: string;
  text: string;
};

function LeakyFeed() {
  const [room, setRoom] = useState(ROOMS[0]);
  const [messages, setMessages] = useState<LeakedMessage[]>([]);
  // A plain counter the demo keeps for the learner: how many subscriptions
  // this component has opened so far.
  const [subscriptions, setSubscriptions] = useState(0);

  useEffect(() => {
    const socket = fakeSocket(room, { intervalMs: NO_UNSUBSCRIBE_INTERVAL_MS });
    // bad: the subscription is started on every room change and never stopped.
    // The previous room's socket keeps sending, so each message arrives once
    // for every subscription that is still open.
    socket.subscribe((message) => {
      setMessages((current) => [
        ...current,
        {
          id: current.length + 1,
          room: message.room,
          author: message.author,
          text: message.text,
        },
      ]);
    });
    setSubscriptions((count) => count + 1);
  }, [room]);

  return (
    <div>
      <h3>Three rooms, three sockets</h3>
      <p>
        Switching room starts a new subscription but the old one is never
        stopped. Try two switches, then wait: the messages from every room keep
        arriving, and one message is delivered once per open socket.
      </p>
      <label>
        Room
        <select
          value={room}
          onChange={(event) => setRoom(event.currentTarget.value)}
        >
          {ROOMS.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <p>Subscriptions started: {subscriptions}</p>
      <p>Messages received: {messages.length}</p>
      <ul aria-label="Leaked messages">
        {messages.map((message) => (
          <li key={message.id}>
            {message.room} - {message.author}: {message.text}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function NoUnsubscribe() {
  return (
    <div>
      <p>
        The effect below starts a socket for the chosen room but returns no
        cleanup. Every room switch adds one more live subscription.
      </p>
      <LeakyFeed />
    </div>
  );
}
