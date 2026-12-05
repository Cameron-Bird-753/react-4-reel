// Lesson i07, Bad variant 2: everything is still in one context, but the value
// is memoised. Memoisation keeps the object stable between unrelated renders;
// it cannot help here, because the draft changes on every keystroke and the
// room list reads the same context
// (docs/architecture/lessons-m14-spec.md section i07).
import { createContext, useContext, useMemo, useRef, useState } from '@lab/react';
import type { ReactNode } from 'react';

type ChatUser = { name: string };
type ChatValue = { user: ChatUser; draft: string; setDraft: (value: string) => void };

const CURRENT_USER: ChatUser = { name: 'You' };

const ROOMS = ['the north wall', 'the gatehouse', 'the kitchens'];

const ChatContext = createContext<ChatValue | null>(null);

function useChat(): ChatValue {
  const value = useContext(ChatContext);
  if (value === null) {
    throw new Error('ChatContext is missing its provider');
  }
  return value;
}

function RoomList() {
  const { user } = useChat();
  const renders = useRef(0);
  renders.current += 1;

  return (
    <section aria-label="Rooms">
      <h3>Rooms</h3>
      <p>RoomList renders: {renders.current}</p>
      <p>Signed in as {user.name}.</p>
      <ul>
        {ROOMS.map((room) => (
          <li key={room}>{room}</li>
        ))}
      </ul>
    </section>
  );
}

function TypingPreview() {
  const { draft } = useChat();
  const renders = useRef(0);
  renders.current += 1;

  return (
    <p>
      TypingPreview renders: {renders.current} —{' '}
      {draft === '' ? 'nothing typed yet' : `draft: ${draft}`}
    </p>
  );
}

type ChatBoardProps = { children: ReactNode };

function ChatBoard({ children }: ChatBoardProps) {
  const [draft, setDraft] = useState('');

  // The object is memoised, so unrelated renders reuse it. The draft is in the
  // dependencies, though, and the room list reads this same value: every
  // keystroke changes the draft, so the memoised value changes too.
  const value = useMemo<ChatValue>(
    () => ({ user: CURRENT_USER, draft, setDraft }),
    [draft],
  );

  return (
    <ChatContext value={value}>
      {children}
      <h3>Write a message</h3>
      <label>
        Typing draft
        <input
          value={draft}
          onChange={(event) => setDraft(event.currentTarget.value)}
        />
      </label>
      <TypingPreview />
      <p>
        Memoising the value is not enough: the draft is part of it, so the value
        changes on every keystroke and the room list re-renders too.
      </p>
    </ChatContext>
  );
}

export function OneBigContext() {
  return (
    <ChatBoard>
      <RoomList />
    </ChatBoard>
  );
}
