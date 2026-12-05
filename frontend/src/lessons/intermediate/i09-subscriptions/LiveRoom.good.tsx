// Lesson i09, Good variant: one live chat room at a time. The effect subscribes
// to the room's fake socket and returns the unsubscribe function as its
// cleanup, so switching rooms stops the old socket before the new one starts
// (docs/architecture/lessons-m14-spec.md section i09). The State & leaks panel
// shows one live subscription; switching rooms twice still leaves one.
import { useEffect, useState } from '@lab/react';
import { fakeSocket } from '../../../lab/services';

// The interval the room's socket emits on; fixed so tests can advance time.
export const LIVE_ROOM_INTERVAL_MS = 1000;

const ROOMS = ['the north wall', 'the gatehouse', 'the kitchens'];

type LiveMessage = {
  id: number;
  room: string;
  author: string;
  text: string;
};

function LiveRoomFeed() {
  const [room, setRoom] = useState(ROOMS[0]);
  const [messages, setMessages] = useState<LiveMessage[]>([]);

  useEffect(() => {
    const socket = fakeSocket(room, { intervalMs: LIVE_ROOM_INTERVAL_MS });
    // The effect owns the subscription: it starts it and returns the function
    // that stops it. React runs the cleanup before the next effect (a room
    // switch) and on unmount, so at most one socket is open at a time.
    const unsubscribe = socket.subscribe((message) => {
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

    return () => {
      unsubscribe();
    };
  }, [room]);

  return (
    <div>
      <h3>One socket, cleaned up on every switch</h3>
      <p>
        The feed subscribes to one room. Switching rooms runs the cleanup first,
        so the old room stops sending before the new one starts. Every message
        arrives once.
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
      <p>One open subscription: the socket for {room}.</p>
      <p>Messages received: {messages.length}</p>
      <ul aria-label="Live messages">
        {messages.map((message) => (
          <li key={message.id}>
            {message.room} - {message.author}: {message.text}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LiveRoom() {
  return (
    <div>
      <p>
        This demo shows the value of a cleanup: the effect that opens the room
        socket also closes it, so switching rooms leaves one socket, not three.
      </p>
      <LiveRoomFeed />
    </div>
  );
}
