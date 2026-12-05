// Lesson i12, Bad variant: the same Team Chat app with six seeded bugs
// (docs/architecture/lessons-m14-spec.md section i12). One bug comes from each
// earlier intermediate lesson, so the learner can hunt it with the seven-step
// method: a new context value object on every render (i07), a socket with no
// unsubscribe (i09), a derived count kept in state and synced by an effect
// (i02), no focus return after the room-details dialog closes (i04), no error
// boundary around the reactions widget (i10) and a useState behind a condition
// (i08). The app-level boundary keeps the demo page up, and the composer's own
// boundary shows the hook error.
import {
  Component,
  Fragment,
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from '@lab/react';
import type { ReactNode } from 'react';
import { fakeSocket } from '../../../lab/services';

// The same fixed interval as the Good variant, so tests can advance time.
export const LIVE_INTERVAL_MS = 1000;

const ROOMS: Room[] = ['the north wall', 'the gatehouse', 'the kitchens'];
type Room = string;

type User = { id: string; name: string; role: string; online: boolean };
type Theme = 'light' | 'dark';
type ChatMessage = { id: number; room: Room; author: string; text: string };

const STARTING_USERS: User[] = [
  { id: 'rin', name: 'Rin', role: 'Design Lead', online: true },
  { id: 'mira', name: 'Mira', role: 'QA Engineer', online: true },
  { id: 'tavi', name: 'Tavi', role: 'Docs Editor', online: false },
];

// bad (i07): one context holds everything, and its value is rebuilt as a new
// object on every render of the provider. React compares context values by
// identity, so every consumer re-renders on every keystroke.
type ChatValue = {
  room: Room;
  rooms: Room[];
  setRoom: (room: Room) => void;
  draft: string;
  setDraft: (value: string) => void;
  theme: Theme;
  toggleTheme: () => void;
  users: User[];
  onlineCount: number;
  togglePresence: (id: string) => void;
  messages: ChatMessage[];
};

const ChatContext = createContext<ChatValue | null>(null);

function useChat(): ChatValue {
  const value = useContext(ChatContext);
  if (value === null) {
    throw new Error('ChatContext is missing its provider');
  }
  return value;
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

type BoundaryProps = { children?: ReactNode; label: string };
type BoundaryState = { message: string; attempt: number };

// type needed by the strict checker: an error boundary is a class with props
// and state, and getDerivedStateFromError receives the thrown value as unknown.
class ChatBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { message: '', attempt: 0 };

  static getDerivedStateFromError(error: unknown): Partial<BoundaryState> {
    return { message: messageOf(error) };
  }

  restart = () => {
    this.setState((state) => ({ message: '', attempt: state.attempt + 1 }));
  };

  render() {
    if (this.state.message !== '') {
      return (
        <section role="alert">
          <h4>{this.props.label}</h4>
          <p>{this.state.message}</p>
          <p>
            One boundary wrapped the whole chat, so a widget without its own
            boundary took every room, message and control down with it.
          </p>
          <button type="button" onClick={this.restart}>
            Start the chat again
          </button>
        </section>
      );
    }

    return <Fragment key={this.state.attempt}>{this.props.children}</Fragment>;
  }
}

class ComposerBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { message: '', attempt: 0 };

  static getDerivedStateFromError(error: unknown): Partial<BoundaryState> {
    return { message: messageOf(error) };
  }

  retry = () => {
    this.setState((state) => ({ message: '', attempt: state.attempt + 1 }));
  };

  render() {
    if (this.state.message !== '') {
      return (
        <section role="alert">
          <h4>{this.props.label}</h4>
          <p>{this.state.message}</p>
          <p>
            The composer called one more hook while the draft box was shown, so
            the second render had fewer hooks than the first.
          </p>
          <button type="button" onClick={this.retry}>
            Try the composer again
          </button>
        </section>
      );
    }

    return <Fragment key={this.state.attempt}>{this.props.children}</Fragment>;
  }
}

function RoomList() {
  const { room, rooms, setRoom, draft } = useChat();
  const renders = useRef(0);
  renders.current += 1;

  return (
    <section aria-label="Rooms">
      <h4>Rooms</h4>
      <p>Room list renders: {renders.current}</p>
      <label>
        Room
        <select value={room} onChange={(event) => setRoom(event.currentTarget.value)}>
          {rooms.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <p>The draft is {draft === '' ? 'empty' : `"${draft}"`}.</p>
    </section>
  );
}

function PresencePanel() {
  const { users, onlineCount, togglePresence } = useChat();

  return (
    <section aria-label="People">
      <h4>People</h4>
      <p>People online: {onlineCount}</p>
      <ul>
        {users.map((user) => (
          <li key={user.id}>
            {user.name} ({user.role}): {user.online ? 'online' : 'away'}
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => togglePresence('rin')}>
        Set Rin away or online
      </button>
    </section>
  );
}

function Composer() {
  const { draft, setDraft } = useChat();
  const [showDraftBox, setShowDraftBox] = useState(true);
  // bad (i08): the hook below only runs while the draft box is shown, so the
  // hook list changes when the box is hidden and React throws.
  let extraDraftState: [string, (value: string) => void] | null = null;
  if (showDraftBox) {
    extraDraftState = useState('');
  }

  return (
    <section aria-label="Composer">
      <h4>Composer</h4>
      <label>
        Draft message
        <input
          value={draft}
          onChange={(event) => setDraft(event.currentTarget.value)}
        />
      </label>
      <p>
        Hooks called this render: {showDraftBox ? 'draft, extra draft' : 'draft'}.
      </p>
      {extraDraftState !== null && (
        <label>
          Extra draft
          <input
            value={extraDraftState[0]}
            onChange={(event) => extraDraftState[1](event.currentTarget.value)}
          />
        </label>
      )}
      <button type="button" onClick={() => setShowDraftBox(false)}>
        Hide draft box
      </button>
    </section>
  );
}

function LiveFeed() {
  const { messages } = useChat();

  return (
    <section aria-label="Live messages">
      <h4>Live messages</h4>
      <p>Messages received: {messages.length}</p>
      <ul aria-label="Leaked messages">
        {messages.map((message) => (
          <li key={message.id}>
            {message.room} - {message.author}: {message.text}
          </li>
        ))}
      </ul>
    </section>
  );
}

function RoomDetails() {
  const { room } = useChat();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const fieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      fieldRef.current?.focus();
    }
  }, [open]);

  return (
    <section aria-label="Room details">
      <h4>Room details</h4>
      <button type="button" onClick={() => setOpen(true)}>
        Open room details
      </button>
      {open && (
        <div role="dialog" aria-modal="true" aria-labelledby="i12-bad-dialog-title">
          <h5 id="i12-bad-dialog-title">Room details for {room}</h5>
          <label>
            Room note
            <input
              ref={fieldRef}
              value={note}
              onChange={(event) => setNote(event.currentTarget.value)}
            />
          </label>
          <button type="button" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
      )}
    </section>
  );
}

function Reactions() {
  const [broken, setBroken] = useState(false);

  if (broken) {
    throw new Error('The reactions widget could not read the room.');
  }

  return (
    <section aria-label="Reactions">
      <h4>Reactions</h4>
      <p>Reactions: 3 thumbs up.</p>
      <button type="button" onClick={() => setBroken(true)}>
        Break the reactions widget
      </button>
    </section>
  );
}

type ChatAppProps = { children: ReactNode };

function ChatApp({ children }: ChatAppProps) {
  const [room, setRoom] = useState<Room>(ROOMS[0]);
  const [draft, setDraft] = useState('');
  const [theme, setTheme] = useState<Theme>('light');
  const [users, setUsers] = useState<User[]>(STARTING_USERS);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [subscriptions, setSubscriptions] = useState(0);

  // bad (i02): the count is a second copy in state and an effect fills it in
  // after the commit, so the first render shows an old count.
  const [onlineCount, setOnlineCount] = useState(0);
  const staleRenders = useRef(0);

  useEffect(() => {
    // bad (i09): the effect starts a socket on every room change and never
    // returns an unsubscribe, so the old rooms keep sending.
    const socket = fakeSocket(room, { intervalMs: LIVE_INTERVAL_MS });
    socket.subscribe((message) => {
      setMessages((current) => [
        ...current,
        {
          id: current.length + 1,
          room,
          author: message.author,
          text: message.text,
        },
      ]);
    });
    setSubscriptions((count) => count + 1);
  }, [room]);

  useEffect(() => {
    setOnlineCount(users.filter((user) => user.online).length);
  }, [users]);

  const correctOnlineCount = users.filter((user) => user.online).length;
  if (onlineCount !== correctOnlineCount) {
    staleRenders.current += 1;
  }

  function togglePresence(id: string) {
    setUsers((current) =>
      current.map((user) =>
        user.id === id ? { ...user, online: !user.online } : user,
      ),
    );
  }

  function toggleTheme() {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'));
  }

  // bad (i07): a new object literal on every render. Every field is often the
  // same as before, but the identity of the value is new.
  const value: ChatValue = {
    room,
    rooms: ROOMS,
    setRoom,
    draft,
    setDraft,
    theme,
    toggleTheme,
    users,
    onlineCount,
    togglePresence,
    messages,
  };

  return (
    <ChatContext value={value}>
      <div data-theme={theme}>
        <h3>Team Chat with six seeded bugs</h3>
        <p>
          Theme: {theme}{' '}
          <button type="button" onClick={toggleTheme}>
            Switch to {theme === 'light' ? 'dark' : 'light'} theme
          </button>
        </p>
        <p>Old presence count on screen: {staleRenders.current} times.</p>
        <p>Subscriptions started: {subscriptions}</p>
        {children}
        <PresencePanel />
        <ComposerBoundary label="Composer: this part stopped">
          <Composer />
        </ComposerBoundary>
        <RoomDetails />
        <Reactions />
        <LiveFeed />
      </div>
    </ChatContext>
  );
}

export function SeededChatBugs() {
  return (
    <div>
      <p>
        Six bugs are planted in this Team Chat: one from each earlier lesson.
        Nothing crashes the lesson page, but the panels and the screens show a
        wrong result for each one. Use the seven-step method and open one answer
        at a time in the Bug hunt below.
      </p>
      <ChatBoundary label="The whole Team Chat stopped">
        <ChatApp>
          <RoomList />
        </ChatApp>
      </ChatBoundary>
    </div>
  );
}
