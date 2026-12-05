// Lesson i08, Bad variant 2: two components call the same custom hook and
// expect its state to be shared. It is not: each call keeps its own useState,
// so a message added in the Inbox never appears in the Digest
// (docs/architecture/lessons-m14-spec.md section i08).
import { useState } from '@lab/react';

type RoomMessage = {
  id: number;
  text: string;
};

const ROOM_ID = 'the north wall';

function useRoomMessages(roomId: string) {
  const [messages, setMessages] = useState<RoomMessage[]>([
    { id: 1, text: `A message in ${roomId}.` },
    { id: 2, text: 'A second message.' },
  ]);

  function add() {
    setMessages((current) => [
      ...current,
      { id: current.length + 1, text: 'A new message.' },
    ]);
  }

  return { messages, add };
}

function RoomInbox() {
  const { messages, add } = useRoomMessages(ROOM_ID);

  return (
    <section aria-label="Inbox">
      <h4>Inbox</h4>
      <p>Inbox messages: {messages.length}</p>
      <ul>
        {messages.map((message) => (
          <li key={message.id}>{message.text}</li>
        ))}
      </ul>
      <button type="button" onClick={add}>
        Add a message to Inbox
      </button>
    </section>
  );
}

function RoomDigest() {
  const { messages } = useRoomMessages(ROOM_ID);

  return (
    <section aria-label="Digest">
      <h4>Digest</h4>
      <p>Digest messages: {messages.length}</p>
      <ul>
        {messages.map((message) => (
          <li key={message.id}>{message.text}</li>
        ))}
      </ul>
    </section>
  );
}

export function SharedStateAssumption() {
  return (
    <div>
      <h3>Two panels, one expected list</h3>
      <p>
        Both panels call useRoomMessages(&apos;the north wall&apos;) and expect
        to share one message list. Add a message in the Inbox and look at the
        Digest: it does not change, because each call keeps its own state.
      </p>
      <RoomInbox />
      <RoomDigest />
    </div>
  );
}
