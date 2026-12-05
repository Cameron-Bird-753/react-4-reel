// Lesson i06, Good variant: the current user is provided once at the top of
// the room with CurrentUserContext. A deep MessageItem reads it with
// useContext, and RoomLayout receives children instead of a forwarded user
// prop (docs/architecture/lessons-m13-spec.md section i06).
import { createContext, useContext } from '@lab/react';
import type { ReactNode } from 'react';

type ChatUser = { name: string };
type Message = { id: string; text: string };

const CURRENT_USER: ChatUser = { name: 'You' };

const MESSAGES: Message[] = [
  { id: 'm1', text: 'The watchfires are lit.' },
  { id: 'm2', text: 'The north road is clear.' },
  { id: 'm3', text: 'Then we hold the line here.' },
];

// The default is used only by a consumer with no provider above it. The Good
// demo always renders the provider, so no message can show "Guest".
const CurrentUserContext = createContext<ChatUser>({ name: 'Guest' });

function MessageItem({ message }: { message: Message }) {
  // Deep in the tree: the user prop was passed through none of the components
  // between the provider and this line.
  const user = useContext(CurrentUserContext);
  return (
    <li>
      <strong>{user.name}</strong>: {message.text}
    </li>
  );
}

function MessageList() {
  return (
    <ul aria-label="Messages in the room">
      {MESSAGES.map((message) => (
        <MessageItem key={message.id} message={message} />
      ))}
    </ul>
  );
}

type RoomLayoutProps = { children: ReactNode };

function RoomLayout({ children }: RoomLayoutProps) {
  // Composition: the layout decides where its children go, not which props to
  // forward. The current user never appears in this component.
  return (
    <section>
      <h3>Room: the north wall</h3>
      {children}
    </section>
  );
}

export function ChatTheme() {
  return (
    <CurrentUserContext value={CURRENT_USER}>
      <RoomLayout>
        <MessageList />
        <p>
          The user is provided once above the room. RoomLayout receives only
          children, so the user prop is not forwarded through it.
        </p>
      </RoomLayout>
    </CurrentUserContext>
  );
}
