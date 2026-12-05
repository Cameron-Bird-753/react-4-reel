// Lesson i08, Good variant: a custom hook `useRoomMessages(roomId)` keeps the
// message list and the draft. Two panels call the same hook, and each call gets
// its own message list and draft, because React stores state per component
// instance, not per hook function
// (docs/architecture/lessons-m14-spec.md section i08).
import { useState } from '@lab/react';

type RoomMessage = {
  id: number;
  author: string;
  text: string;
};

const ROOM_ID = 'the north wall';

const STARTING_MESSAGES: RoomMessage[] = [
  { id: 1, author: 'Lookout', text: 'The north wall is quiet.' },
  { id: 2, author: 'You', text: 'Keep watching until the change of watch.' },
];

// A custom hook: the name starts with "use", it calls other hooks, and it
// returns what a component needs. Every call gets its own `messages` and
// `draft`, because React keeps the hook state per component instance.
function useRoomMessages(roomId: string) {
  const [messages, setMessages] = useState<RoomMessage[]>(() =>
    roomId === ROOM_ID ? STARTING_MESSAGES : [],
  );
  const [draft, setDraft] = useState('');

  function send() {
    const text = draft.trim();
    if (text === '') {
      return;
    }
    setMessages((current) => [
      ...current,
      { id: current.length + 1, author: 'You', text },
    ]);
    setDraft('');
  }

  return { messages, draft, setDraft, send };
}

type RoomPanelProps = {
  name: string;
};

function RoomPanel({ name }: RoomPanelProps) {
  const { messages, draft, setDraft, send } = useRoomMessages(ROOM_ID);

  return (
    <section aria-label={name}>
      <h4>{name}</h4>
      <p>
        {name} messages: {messages.length}
      </p>
      <ul>
        {messages.map((message) => (
          <li key={message.id}>
            <strong>{message.author}:</strong> {message.text}
          </li>
        ))}
      </ul>
      <label>
        Draft for {name}
        <input
          value={draft}
          onChange={(event) => setDraft(event.currentTarget.value)}
        />
      </label>
      <button type="button" aria-label={`Send from ${name}`} onClick={send}>
        Send
      </button>
    </section>
  );
}

// The section names this file useOnlineStatus.good.tsx; the demo it describes
// is the useRoomMessages(roomId) custom hook below, so the component export
// follows the hook (docs/architecture/lessons-m14-spec.md section i08).
export function UseRoomMessages() {
  return (
    <div>
      <h3>Two panels, two copies</h3>
      <p>
        Both panels below call the custom hook useRoomMessages('the north
        wall'). A custom hook shares the logic, not the state: each call
        gets its own message list and its own draft, so sending in one panel
        leaves the other unchanged.
      </p>
      <RoomPanel name="Inbox" />
      <RoomPanel name="Digest" />
    </div>
  );
}
