// Lesson i07, Good variant: the chat is split into two contexts. The current
// user lives in one context and the typing draft in another whose value is
// memoised. The room list reads only the user context, and the board receives
// it as `children`, so typing a message re-renders the composer and the typing
// preview but not the room list
// (docs/architecture/lessons-m14-spec.md section i07).
import { createContext, useContext, useMemo, useRef, useState } from '@lab/react';
import type { ReactNode } from 'react';

type ChatUser = { name: string };
type DraftValue = { draft: string; setDraft: (value: string) => void };

const CURRENT_USER: ChatUser = { name: 'You' };

const ROOMS = ['the north wall', 'the gatehouse', 'the kitchens'];

// One context per value: a component that reads the user context is not a
// consumer of the draft context, so a change to the draft cannot re-render it.
const UserContext = createContext<ChatUser>({ name: 'Guest' });
const DraftContext = createContext<DraftValue | null>(null);

function useDraft(): DraftValue {
  const value = useContext(DraftContext);
  if (value === null) {
    throw new Error('DraftContext is missing its provider');
  }
  return value;
}

function RoomList() {
  const user = useContext(UserContext);
  // A diagnostic: the count is shown on screen, so this demo can show that
  // typing does not reach the room list. It changes on every render call.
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
  const { draft } = useDraft();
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

  // The draft object is new only when the draft changes, so its identity is
  // stable between renders that touch something else. The user object is
  // created once at module level, so its identity never changes at all.
  const draftValue = useMemo<DraftValue>(() => ({ draft, setDraft }), [draft]);
  const user = useMemo(() => CURRENT_USER, []);

  return (
    <div>
      <UserContext value={user}>
        {children}
        <DraftContext value={draftValue}>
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
            Typing changes the draft context only. The room list reads the user
            context, so it does not re-render.
          </p>
        </DraftContext>
      </UserContext>
    </div>
  );
}

export function ChatRooms() {
  return (
    <ChatBoard>
      <RoomList />
    </ChatBoard>
  );
}
