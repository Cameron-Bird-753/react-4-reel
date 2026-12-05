// Lesson i06, Bad variant 2: the current user travels from the page that owns
// it to MessageItem through five components that never read it. Each one takes
// the user as a prop only to pass it on, and the passes counter shows the
// length of that chain (docs/architecture/lessons-m13-spec.md section i06).

type ChatUser = { name: string };
type Message = { id: string; text: string };

const CURRENT_USER: ChatUser = { name: 'You' };

const MESSAGES: Message[] = [
  { id: 'm1', text: 'The watchfires are lit.' },
  { id: 'm2', text: 'The north road is clear.' },
  { id: 'm3', text: 'Then we hold the line here.' },
];

// Every wrapper carries the user and the number of props forwarded so far.
type Drilled = { user: ChatUser; passes: number };

function forwarded({ user, passes }: Drilled): Drilled {
  return { user, passes: passes + 1 };
}

function ChatShell(props: Drilled) {
  return <RoomPanel {...forwarded(props)} />;
}

function RoomPanel(props: Drilled) {
  return (
    <section>
      <h3>Room: the north wall</h3>
      <MessageList {...forwarded(props)} />
    </section>
  );
}

function MessageList({ user, passes }: Drilled) {
  const next = forwarded({ user, passes });
  return (
    <ul aria-label="Messages in the room">
      {MESSAGES.map((message) => (
        <MessageGroup key={message.id} message={message} {...next} />
      ))}
    </ul>
  );
}

function MessageGroup({ message, ...rest }: Drilled & { message: Message }) {
  return <MessageRow message={message} {...forwarded(rest)} />;
}

function MessageRow({ message, ...rest }: Drilled & { message: Message }) {
  return <MessageItem message={message} {...forwarded(rest)} />;
}

function MessageItem({ message, user, passes }: Drilled & { message: Message }) {
  return (
    <li>
      <strong>{user.name}</strong>: {message.text}{' '}
      <span>· props passed through: {passes}</span>
    </li>
  );
}

export function PropDrilling() {
  return (
    <div>
      <h3>Room without context</h3>
      <ChatShell user={CURRENT_USER} passes={0} />
      <p>
        The user is passed through five components that do not read it:
        ChatShell, RoomPanel, MessageList, MessageGroup and MessageRow.
      </p>
    </div>
  );
}
