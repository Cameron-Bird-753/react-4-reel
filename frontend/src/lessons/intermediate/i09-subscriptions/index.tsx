// Lesson i09: Subscriptions (docs/architecture/curriculum.md, Intermediate
// track; docs/architecture/lessons-m14-spec.md section i09). The demos live
// beside this file; the lesson text follows docs/architecture/lesson-spec.md
// sections 2, 5, 6, 10 and 11. A subscription is an outside resource that an
// effect starts and its cleanup stops; the Bad variants never stop it and
// start it during render.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { i09Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A subscription is a newspaper delivery. You sign up once and copies keep
        arriving until you cancel. Sign up for a second paper without
        cancelling the first, and two papers arrive every morning. Sign up
        three times, and you have three papers to carry in.
      </p>
      <p>
        A chat room works the same way. The room sends a message whenever
        something happens, and your app listens for as long as it is
        subscribed. That is useful: the screen updates without asking again and
        again. It also means somebody has to cancel. The part of the code that
        starts the listening is the part that should stop it.
      </p>
      <p>
        The Good demo starts one subscription for the room you choose and
        cancels it before it starts the next one. Switch rooms twice and the
        panel shows one open subscription; every message arrives once. The first
        Bad demo starts a new subscription on every switch and cancels none, so
        the old rooms keep sending: news arrives from every open subscription,
        rooms you left included. The second Bad demo starts listening while it is drawing
        the screen. Drawing should only work out what to show; starting
        something there means every redraw starts another subscription, and the
        demo gets faster and faster until it stops itself.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        A <Term id="subscription">subscription</Term> is a resource outside
        React that delivers events until it is closed: the live messages of a
        chat room, here through <code>fakeSocket(room).subscribe</code>. The
        effect that opens it owns it, so the effect returns the{' '}
        <Term id="unsubscribe">unsubscribe</Term> function as its cleanup. React
        runs that cleanup before the effect runs again (a room change) and on
        unmount, so one effect run has at most one open socket.
      </p>
      <p>
        The socket in the demo stands in for a{' '}
        <Term id="websocket">websocket</Term>, a long-lived connection where the
        server pushes messages after the first handshake. A websocket is not a
        request that finishes: it stays open, which is why a missing cleanup
        keeps receiving messages for a component that has already moved on. When
        a resource outlives its owner, the leak shows up as a{' '}
        <Term id="resource-leak">resource leak</Term>: the subscription is still
        alive in the State &amp; leaks panel while its component is gone, and the
        page keeps doing work nobody asked for.
      </p>
      <p>
        In the Bad no-unsubscribe demo the effect depends on <code>room</code>{' '}
        but returns nothing. Switching rooms runs the effect again without
        closing the previous socket, so after two switches three subscriptions
        are open and each tick adds three lines, one per socket. In development,
        StrictMode also runs an effect setup, cleanup and setup once on mount
        (since React 18), which is why the demo can show four open subscriptions
        with StrictMode on and three with it off. The Bad subscribe-in-render
        demo puts the subscribe call in the component body: that runs during
        render, where React may render twice or throw the result away, and each
        delivered message sets state and renders again. A module-level guard
        stops it after 20 subscriptions instead of letting it grow forever.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: no cleanup, so sockets pile up</h3>
      <p>
        Select &quot;Bad: no cleanup: sockets pile up&quot; and switch the room
        twice. The demo has started three subscriptions, one per room you chose;
        with StrictMode off (the default) the count starts at one. Wait
        a second: the feed adds one line for every open subscription, so three
        lines arrive at a time instead of one, two of them from rooms you left
        (each pretend socket writes its own message, so the lines differ). The
        State &amp; leaks panel lists three alive sockets for the same
        component.
      </p>
      <p>
        Why: the effect calls <code>socket.subscribe</code> but returns no
        cleanup. On each room change React runs the effect again, and nothing
        closes the socket from the previous run. The old rooms keep delivering,
        which is why messages from rooms you left still arrive.
      </p>

      <h3>Bad: subscribing during render</h3>
      <p>
        Select &quot;Bad: subscribing during render&quot; and wait. The
        subscription count climbs on its own, the short message list changes
        faster and faster, and after twenty subscriptions the demo shows{' '}
        <em>Stopped: subscribing in render</em>. The page stays up because the
        demo stops itself, not because React accepted the code.
      </p>
      <p>
        Why: <code>fakeSocket(room).subscribe</code> is called in the component
        body, so it runs during render. Render must be a pure calculation: React
        may call it twice in development (StrictMode does), and it may throw a
        render away. The listener calls <code>setMessages</code>, so every
        delivered message renders the component again and opens yet another
        socket. The State &amp; leaks tab does not list these sockets: it only
        records resources started from an effect or an event. Effects are the place for this work because they run after the
        commit and pair every start with a cleanup.
      </p>

      <h3>Good: one socket, cleaned up on every switch</h3>
      <p>
        The Good variant subscribes in an effect and returns the unsubscribe
        function. Switch rooms twice and open the State &amp; leaks panel: one
        socket is alive, named for the room you chose, and every message is
        added once. The Timeline shows a subscription stop before each new
        start.
      </p>
    </div>
  );
}

export const i09Lesson: Lesson = {
  id: 'i09',
  track: 'intermediate',
  lab: 'chat',
  title: 'Subscriptions',
  plainGoal:
    'Subscribe in an effect, unsubscribe in its cleanup, and keep one open socket per room.',
  variants: i09Variants,
  controls: ['mount', 'strict', 'step'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'State & leaks panel',
      steps: [
        'Open the demo tab "State & leaks" and read the Alive resources list under the component.',
        'In the Good variant switch rooms twice: the list keeps one "socket room ..." entry, named for the room you chose.',
        'In the Bad no-unsubscribe variant switch rooms twice: the list grows to three sockets, and after Unmount they say LEAK: owner unmounted.',
      ],
    },
    {
      tool: 'Timeline start and stop lines',
      steps: [
        'Open the Timeline and switch the room in the Good variant. A subscription stop line for the old room comes before the start line for the new one.',
        'In the Bad no-unsubscribe variant switch rooms twice: start lines appear with no stop lines, which is the effect running again without a cleanup.',
        'Use the Step control to reveal the lines one at a time if the list moves too fast.',
      ],
    },
    {
      tool: 'Memory panel',
      steps: [
        'Open the browser DevTools Memory panel and take a heap snapshot before you start switching rooms.',
        'Switch rooms a few times in the Bad no-unsubscribe variant, then take a second snapshot and compare the counts: the subscription and its listener objects stay in memory.',
        'In the Good variant the old listener objects are released, so the count after the comparison stays flat.',
      ],
    },
  ],
  versions: {
    same: 'Subscriptions belong in an effect with a cleanup in both React 18 and React 19: the effect runs after the commit, and the cleanup runs before the effect runs again and on unmount. StrictMode has double-invoked effects on mount since React 18, so a development build opens, closes and reopens a subscription once; production does not. An effect that subscribes without a cleanup leaks the same way in both versions.',
    source: [
      'https://react.dev/learn/synchronizing-with-effects#subscribing-to-events',
      'https://react.dev/reference/react/StrictMode',
    ],
  },
  review: [
    {
      snippet: `function RoomFeed({ room }) {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const socket = fakeSocket(room);
    socket.subscribe((message) =>
      setMessages((current) => current.concat(message)),
    );
  }, []);

  return <MessageList messages={messages} />;
}`,
      question:
        'After switching to another room, new messages still come from the first room. Why?',
      choices: [
        'The effect has an empty dependency array, so it never runs for a new room and never returns a cleanup',
        'setMessages must be inside a second effect to update the list',
        'fakeSocket can only deliver one message per room',
      ],
      answer: 0,
      why: 'The effect runs once on mount, with the room of that first render (a stale closure), and returns no cleanup. The first socket stays open, even after the component is gone, and no socket is ever opened for the new room. The fix is to list room in the dependency array and return the unsubscribe function as the cleanup.',
    },
    {
      snippet: `function useRoomMessages(room) {
  const [messages, setMessages] = useState([]);

  const socket = fakeSocket(room);
  socket.subscribe((message) => setMessages((current) => [...current, message]));

  return messages;
}`,
      question:
        'Messages arrive faster and faster, although only one room is shown. What is the bug?',
      choices: [
        'The custom hook is called too often, so React shares one message list between components',
        'The subscribe call runs during render, so every render opens another socket and the listener sets state again',
        'fakeSocket returns a new socket on every call, which React does not allow inside a hook',
      ],
      answer: 1,
      why: 'A custom hook runs as part of the calling component, so the subscribe call is a side effect during render. Each render opens another socket, and the listener updates state, which renders again and opens more. The subscribe and unsubscribe belong in a useEffect keyed on room; the hook keeps its state as usual.',
    },
  ],
  learnMore: `I am learning React (intermediate level). Explain subscriptions and the cleanup that stops them. I understand effects, the dependency array, cleanup functions, useState and custom hooks.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a subscription with no cleanup, and a subscription started during render), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['effects-sync', 'ownership'],
  pitfalls: ['handler-fires-many-times', 'memory-grows'],
  // The section names the order, owner and prevent steps.
  troubleshooting: {
    order:
      'Order: read the Timeline around one room switch. A subscription stop line for the old room should come before the start line for the new room. If every switch adds a start with no stop, the effect ran again without a cleanup, and the sockets from the earlier runs are still open.',
    owner:
      'Owner: find the component whose effect starts the socket. In the demo it is the feed that calls fakeSocket(room).subscribe, and the State & leaks panel lists the socket under that component. If the owner is unmounted and the subscription is still alive, it is a leak; the panel says LEAK: owner unmounted.',
    prevent:
      'Prevent: make the effect return the unsubscribe function and keep the room in its dependency array, so React closes the old subscription before opening the new one. Add a test that counts the alive subscriptions after two room switches, so a missing cleanup fails the build.',
  },
};
