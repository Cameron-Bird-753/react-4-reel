// Lesson i12, Good variant: the Team Chat lab app with no known bugs
// (docs/architecture/lessons-m14-spec.md section i12; docs/architecture/
// lesson-spec.md sections 2 and 5). Rooms, people and presence, a theme, live
// messages and a room-details dialog. Every rule of the intermediate track is
// in place: context values are memoised and split by what changes, the socket
// effect returns its unsubscribe cleanup, derived counts are calculated during
// render, focus returns to the button that opened the dialog, every widget has
// its own error boundary and every hook runs on every render. Typed TypeScript:
// typed props, no `any`.
import {
  Component,
  Fragment,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from '@lab/react';
import type { ReactNode } from 'react';
import { fakeSocket } from '../../../lab/services';

// The socket interval, fixed so tests can advance time.
export const LIVE_INTERVAL_MS = 1000;

type Room = string;
const ROOMS: Room[] = ['the north wall', 'the gatehouse', 'the kitchens'];

type User = { id: string; name: string; role: string; online: boolean };

const STARTING_USERS: User[] = [
  { id: 'rin', name: 'Rin', role: 'Design Lead', online: true },
  { id: 'mira', name: 'Mira', role: 'QA Engineer', online: true },
  { id: 'tavi', name: 'Tavi', role: 'Docs Editor', online: false },
];
type Theme = 'light' | 'dark';
type ChatMessage = { id: number; room: Room; author: string; text: string };

type RoomValue = {
  room: Room;
  rooms: readonly Room[];
  setRoom: (room: Room) => void;
};

type DraftValue = { draft: string; setDraft: (value: string) => void };

type ThemeValue = { theme: Theme; toggleTheme: () => void };

type PeopleValue = {
  users: User[];
  onlineCount: number;
  togglePresence: (id: string) => void;
};

type LiveValue = { messages: ChatMessage[] };

// One context per value: a component that reads the room context is not a
// consumer of the draft context, so typing cannot re-render the room list.
const RoomContext = createContext<RoomValue | null>(null);
const DraftContext = createContext<DraftValue | null>(null);
const ThemeContext = createContext<ThemeValue | null>(null);
const PeopleContext = createContext<PeopleValue | null>(null);
const LiveContext = createContext<LiveValue | null>(null);

function useRoom(): RoomValue {
  const value = useContext(RoomContext);
  if (value === null) {
    throw new Error('RoomContext is missing its provider');
  }
  return value;
}

function useDraft(): DraftValue {
  const value = useContext(DraftContext);
  if (value === null) {
    throw new Error('DraftContext is missing its provider');
  }
  return value;
}

function useTheme(): ThemeValue {
  const value = useContext(ThemeContext);
  if (value === null) {
    throw new Error('ThemeContext is missing its provider');
  }
  return value;
}

function usePeople(): PeopleValue {
  const value = useContext(PeopleContext);
  if (value === null) {
    throw new Error('PeopleContext is missing its provider');
  }
  return value;
}

function useLive(): LiveValue {
  const value = useContext(LiveContext);
  if (value === null) {
    throw new Error('LiveContext is missing its provider');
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
class WidgetBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { message: '', attempt: 0 };

  static getDerivedStateFromError(error: unknown): Partial<BoundaryState> {
    return { message: messageOf(error) };
  }

  tryAgain = () => {
    // A new attempt key remounts the children with fresh state.
    this.setState((state) => ({ message: '', attempt: state.attempt + 1 }));
  };

  render() {
    if (this.state.message !== '') {
      return (
        <section role="alert">
          <h4>{this.props.label}: this part stopped</h4>
          <p>{this.state.message}</p>
          <p>The rest of Team Chat keeps working.</p>
          <button type="button" onClick={this.tryAgain}>
            Try again
          </button>
        </section>
      );
    }

    return <Fragment key={this.state.attempt}>{this.props.children}</Fragment>;
  }
}

function RoomList() {
  const { room, rooms, setRoom } = useRoom();
  // A diagnostic: it must not change on every keystroke, because the room
  // list does not read the draft.
  const renders = useRef(0);
  renders.current += 1;

  return (
    <section aria-label="Rooms">
      <h4>Rooms</h4>
      <p>Room list renders: {renders.current}</p>
      <label>
        Room
        <select
          value={room}
          onChange={(event) => setRoom(event.currentTarget.value)}
        >
          {rooms.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
    </section>
  );
}

function PresencePanel() {
  const { users, onlineCount, togglePresence } = usePeople();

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

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <p>
      Theme: {theme}{' '}
      <button type="button" onClick={toggleTheme}>
        Switch to {theme === 'light' ? 'dark' : 'light'} theme
      </button>
    </p>
  );
}

function Composer() {
  const { draft, setDraft } = useDraft();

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
      <p>{draft === '' ? 'Nothing typed yet.' : `Draft: ${draft}`}</p>
    </section>
  );
}

function LiveFeed() {
  const { messages } = useLive();

  return (
    <section aria-label="Live messages">
      <h4>Live messages</h4>
      <p>Messages received: {messages.length}</p>
      <ul aria-label="Live messages">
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
  const { room } = useRoom();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const openerRef = useRef<HTMLButtonElement>(null);
  const fieldRef = useRef<HTMLInputElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      fieldRef.current?.focus();
      return;
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      // The opener owns the focus after the dialog closes, so the next Tab
      // continues from the button that opened it.
      openerRef.current?.focus();
    }
  }, [open]);

  return (
    <section aria-label="Room details">
      <h4>Room details</h4>
      <button ref={openerRef} type="button" onClick={() => setOpen(true)}>
        Open room details
      </button>
      {open && (
        <div role="dialog" aria-modal="true" aria-labelledby="i12-good-dialog-title">
          <h5 id="i12-good-dialog-title">Room details for {room}</h5>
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

type ChatShellProps = { children: ReactNode };

function ChatShell({ children }: ChatShellProps) {
  const [room, setRoom] = useState<Room>(ROOMS[0]);
  const [draft, setDraft] = useState('');
  const [theme, setTheme] = useState<Theme>('light');
  const [users, setUsers] = useState<User[]>(STARTING_USERS);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
    const socket = fakeSocket(room, { intervalMs: LIVE_INTERVAL_MS });
    // The effect owns the subscription and returns the unsubscribe function
    // as its cleanup, so a room switch closes the old socket first.
    const unsubscribe = socket.subscribe((message) => {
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

    return () => {
      unsubscribe();
    };
  }, [room]);

  const togglePresence = useCallback((id: string) => {
    setUsers((current) =>
      current.map((user) =>
        user.id === id ? { ...user, online: !user.online } : user,
      ),
    );
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'));
  }, []);

  // Derived values are calculated during render, so they are correct in the
  // same render that changes their inputs.
  const onlineCount = users.filter((user) => user.online).length;
  const roomMessages = messages.filter((message) => message.room === room).length;

  const roomValue = useMemo<RoomValue>(
    () => ({ room, rooms: ROOMS, setRoom }),
    [room, setRoom],
  );
  const draftValue = useMemo<DraftValue>(() => ({ draft, setDraft }), [draft, setDraft]);
  const themeValue = useMemo<ThemeValue>(
    () => ({ theme, toggleTheme }),
    [theme, toggleTheme],
  );
  const peopleValue = useMemo<PeopleValue>(
    () => ({ users, onlineCount, togglePresence }),
    [users, onlineCount, togglePresence],
  );
  const liveValue = useMemo<LiveValue>(() => ({ messages }), [messages]);

  return (
    <div data-theme={theme}>
      <h3>Team Chat: one room, one socket</h3>
      <p>
        {onlineCount} people online. Messages in {room}: {roomMessages}.
      </p>
      <ThemeContext value={themeValue}>
        <RoomContext value={roomValue}>
          <DraftContext value={draftValue}>
            <PeopleContext value={peopleValue}>
              <LiveContext value={liveValue}>
                <ThemeToggle />
                <div>
                  <WidgetBoundary label="Rooms">{children}</WidgetBoundary>
                  <WidgetBoundary label="People">
                    <PresencePanel />
                  </WidgetBoundary>
                  <WidgetBoundary label="Composer">
                    <Composer />
                  </WidgetBoundary>
                  <WidgetBoundary label="Room details">
                    <RoomDetails />
                  </WidgetBoundary>
                  <WidgetBoundary label="Live messages">
                    <LiveFeed />
                  </WidgetBoundary>
                </div>
              </LiveContext>
            </PeopleContext>
          </DraftContext>
        </RoomContext>
      </ThemeContext>
    </div>
  );
}

export function TeamChat() {
  return (
    <ChatShell>
      <RoomList />
    </ChatShell>
  );
}
