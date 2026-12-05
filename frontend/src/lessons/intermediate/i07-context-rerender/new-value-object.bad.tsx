// Lesson i07, Bad variant 1: one context holds the user, the draft and the
// setter, and its value is a new object on every render. React compares a
// context value by identity, so every consumer re-renders on each keystroke
// even though the user never changes
// (docs/architecture/lessons-m14-spec.md section i07).
import { createContext, useContext, useRef, useState } from '@lab/react';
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

  // bad: a new object literal on every render. `user` and `setDraft` are the
  // same as before, but the identity of `value` is new, so React sees a change.
  const value: ChatValue = { user: CURRENT_USER, draft, setDraft };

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
        Every keystroke creates a new context value, so the room list re-renders
        together with the typing preview.
      </p>
    </ChatContext>
  );
}

export function NewValueObject() {
  return (
    <ChatBoard>
      <RoomList />
    </ChatBoard>
  );
}
