// Lesson i06, Bad variant 1: one MessageItem is rendered outside the
// provider. There is no provider above it, so useContext returns the default
// value of CurrentUserContext and that item shows "Guest" while the items
// inside the provider show the current user
// (docs/architecture/lessons-m13-spec.md section i06).
import { createContext, useContext } from '@lab/react';

type ChatUser = { name: string };
type Message = { id: string; text: string };

const CURRENT_USER: ChatUser = { name: 'You' };

const MESSAGES: Message[] = [
  { id: 'm1', text: 'The watchfires are lit.' },
  { id: 'm2', text: 'The north road is clear.' },
  { id: 'm3', text: 'Then we hold the line here.' },
];

const CurrentUserContext = createContext<ChatUser>({ name: 'Guest' });

function MessageItem({ message }: { message: Message }) {
  const user = useContext(CurrentUserContext);
  return (
    <li>
      <strong>{user.name}</strong>: {message.text}
    </li>
  );
}

export function OutsideProvider() {
  return (
    <div>
      <h3>Room with one item outside the provider</h3>
      <CurrentUserContext value={CURRENT_USER}>
        <ul aria-label="Inside the provider">
          {MESSAGES.slice(0, 2).map((message) => (
            <MessageItem key={message.id} message={message} />
          ))}
        </ul>
      </CurrentUserContext>
      {/* bad: this item has no provider above it, so it reads the default. */}
      <p>The next message is rendered outside the provider:</p>
      <ul aria-label="Outside the provider">
        <MessageItem message={MESSAGES[2]} />
      </ul>
      <p>
        The two messages inside the provider show the current user. The one
        rendered outside it shows the default &quot;Guest&quot;, because a
        consumer without a provider above it receives the default value.
      </p>
    </div>
  );
}
