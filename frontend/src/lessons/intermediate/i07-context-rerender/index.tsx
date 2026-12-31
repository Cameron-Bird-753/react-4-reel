// Lesson i07: Context over-rendering
// (docs/architecture/curriculum.md, Intermediate track;
// docs/architecture/lessons-m14-spec.md section i07). The demos live beside
// this file; the lesson text follows docs/architecture/lesson-spec.md sections
// 2, 5, 6, 10 and 11. A chat splits a user context from a memoised draft
// context so the room list stops re-rendering while someone types; the Bad
// variants show one value object rebuilt every render and one memoised but too
// broad value.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { i07Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Picture a shared noticeboard with one crowded sheet on it: the room list,
        who is signed in, and what someone is typing all share the same sheet.
        Every time someone adds one letter to the typing note, everyone who reads
        the board has to walk over and read the whole sheet again, even if they
        only care about the room list.
      </p>
      <p>
        The fix is two boards. One holds who is signed in; the other holds the
        typing note. The person who checks the room list only looks at the first
        board, so typing on the second one does not send them back to the wall.
      </p>
      <p>
        The Good demo does this: two separate contexts, and the typing board is
        only replaced when the typing really changes. The room list and the typing
        preview each show how many times they have rendered. Type five letters and the room list counter
        stays still, while the typing preview counter goes up. The Bad demos use
        one board for everything: the first rebuilds the whole sheet on every
        render, and the second writes it out neatly but still includes the typing,
        so the room list is sent back to the wall on every letter anyway.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        A context value is compared by{' '}
        <Term id="referential-equality">referential equality</Term>: React uses{' '}
        <code>Object.is</code> to decide whether the value passed to a provider
        changed. When it changed, React re-renders every component that reads
        that context. That is not a bug; it is how a context tells its consumers
        about a new value. But a new object literal such as{' '}
        <code>{'{ user, draft, setDraft }'}</code> is a new identity on every
        render, so every render of the provider looks like a change to every
        consumer.
      </p>
      <p>
        The Bad new-value-object demo builds exactly that object during render.
        Typing changes the draft, the board renders, the value object is new,
        and both the typing preview and the room list re-render. The room list
        reads only <code>user</code>, yet it is a consumer of the context, so the
        new object reaches it.
      </p>
      <p>
        <Term id="memoisation">Memoisation</Term> with <code>useMemo</code> keeps
        the previous value while its dependencies are unchanged, so unrelated
        renders can reuse the same object. The Bad one-big-context demo memoises
        its value, but the draft is in the dependencies, so the value changes on
        every keystroke. A memoised value only helps when its dependencies do not
        change. It also cannot narrow what a consumer subscribed to: the room
        list reads the one context, and that context still carries the draft.
      </p>
      <p>
        <Term id="context-splitting">Context splitting</Term> gives each kind of
        value its own context. In the Good demo the room list reads only the user
        context, while the input and the typing preview read the draft context.
        Typing causes a <Term id="re-render">re-render</Term> of the composer and
        the preview, but the room list is not a consumer of the changing context,
        so its render count stays. The board also passes its room list through as{' '}
        <code>children</code>, so the state-owning component does not recreate
        that element on every render either.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: a new value object on every render</h3>
      <p>
        Select &quot;Bad: a new value object on every render&quot; and type five
        characters. The room list counter and the typing preview counter both go
        up, one step per keystroke (two steps per keystroke while StrictMode is
        on).  The room list does not use the draft at all, yet it renders with
        every letter.
      </p>
      <p>
        Why: the board creates <code>{'{ user, draft, setDraft }'}</code> inside
        its render. Each keystroke changes the state, so the board renders, and
        the value object is a new object with a new identity. React compares the
        value by identity, sees a change on every render, and re-renders every
        consumer, even though <code>user</code> and <code>setDraft</code> are the
        same as before.
      </p>

      <h3>Bad: one big context, even memoised</h3>
      <p>
        Select &quot;Bad: one big context, even memoised&quot; and type again.
        The counters climb in exactly the same way, although the code now uses{' '}
        <code>useMemo</code>. The render count shows that memoising the object
        did not stop the room list from re-rendering.
      </p>
      <p>
        Why: the memoised object still contains <code>draft</code> and lists
        <code>draft</code> in its dependencies. Each keystroke changes the
        dependency, so <code>useMemo</code> returns a new object, and the one
        context changes for every consumer. Memoisation avoids a new identity
        when nothing in the value changed; it cannot avoid one when the value
        itself changes. The room list is still a consumer of a value that
        contains the draft.
      </p>

      <h3>Good: two contexts, stable values</h3>
      <p>
        The Good variant provides the user and the draft through two separate
        contexts. The room list reads the user context only, and the draft value
        is memoised on the draft. Type five letters: the typing preview counter
        rises, the room list counter stays. The fix is the splitting, not a
        different set of hooks: each component now subscribes only to the value
        it reads.
      </p>
    </div>
  );
}

export const i07Lesson: Lesson = {
  id: 'i07',
  track: 'intermediate',
  lab: 'chat',
  title: 'Context over-rendering',
  plainGoal:
    'Split a context so a value that changes often re-renders only the components that read it, and keep the values consumers read stable.',
  variants: i07Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'React DevTools (Highlight updates)',
      steps: [
        'Open React DevTools > Profiler settings and switch on "Highlight updates when components render".',
        'Type one character in the Bad demo: the room list and the typing preview are both outlined, although the room list ignores the draft.',
        'Switch to the Good variant and type again: the typing preview is outlined, and so is the board that holds the composer (it owns the draft state), but the room list gets no outline of its own.',
      ],
    },
    {
      tool: 'Profiler ("Why did this render?")',
      steps: [
        'In React DevTools > Profiler, record a session, type one character, and stop the recording.',
        'Select the room list in the commit and open "Why did this render?": it names a context change, not new props or new state of its own.',
        'Find the provider above it and read its value: a new object literal each render, or a memoised object with the draft in its dependencies.',
      ],
    },
    {
      tool: 'Timeline (render lines)',
      steps: [
        'Open the Timeline tab, clear it, and type one character in the demo.',
        'In the Bad variants a render line for the room list appears after the input state change; in the Good variant only ChatBoard (which holds the composer) and TypingPreview render again.',
        'Compare the counters on screen: each keystroke raises "TypingPreview renders" in every variant, but "RoomList renders" only in the two Bad variants.',
      ],
    },
  ],
  versions: {
    same: 'Splitting a context, memoising its value, and the rule that React re-renders every consumer when the value changes by Object.is are the same in React 18 and 19. The fix does not depend on a version.',
    source:
      'https://react.dev/reference/react/useContext#optimizing-re-renders-when-passing-objects-and-functions',
  },
  review: [
    {
      snippet: `const ChatContext = createContext(null);

function Board({ children }) {
  const [draft, setDraft] = useState('');
  return (
    <ChatContext value={{ draft, setDraft }}>
      {children}
      <input value={draft} onChange={(e) => setDraft(e.target.value)} />
    </ChatContext>
  );
}

function App() {
  return (
    <Board>
      <RoomList />
    </Board>
  );
}`,
            question:
        'RoomList reads ChatContext with useContext. App does not re-render while typing, yet RoomList does. Why?',
      choices: [
        'The context value is a new object on every render of Board, so every consumer sees a change',
        'RoomList receives new props from App on every keystroke',
        'useState in Board makes every component in the app re-render',
      ],
      answer: 0,
      why: 'App and the RoomList element stay the same, so props are not the cause. Board renders on each draft change and creates a new value object; React compares the context value by identity, sees a different object, and re-renders every consumer of that context, including RoomList.',
    },
    {
            snippet: `function Board({ user, children }) {
  const [draft, setDraft] = useState('');
  const value = useMemo(
    () => ({ user, draft, setDraft }),
    [user, draft],
  );
  return (
        <ChatContext value={value}>
      {children}
      <Composer draft={draft} onDraft={setDraft} />
    </ChatContext>
  );
}`,
      question:
                'RoomList is passed in as children and reads only user from ChatContext, but it still re-renders on every keystroke. Why?',
      choices: [
        'The memoised value changes when draft changes, and RoomList is a consumer of that same context',
        'useMemo is broken in React 19',
        'Controlled inputs always re-render every component on the page',
      ],
      answer: 0,
      why: 'useMemo keeps the object only while its dependencies are unchanged. draft is a dependency, so each keystroke produces a new value object, and every consumer of the context re-renders. The fix is to split the context so RoomList reads a value that does not contain the draft.',
    },
  ],
  learnMore: `I am learning React (intermediate level). Explain context over-rendering, referential equality of context values, memoising a context value and splitting contexts. I understand function components, props, state, rendering, createContext, providers and useContext.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a new value object on every render, and one memoised but too broad context value), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['identity'],
  pitfalls: ['everything-rerenders-when-typing'],
  // The section names the order and hypothesis steps.
  troubleshooting: {
    order:
      'Order: open the Timeline, clear it, and type one character. In the Bad variants a render line for the room list appears between the input state change and the commit; in the Good variant only ChatBoard (which holds the composer) and TypingPreview render again. The Profiler\'s "Why did this render?" names "Context changed" for the room list.',
    hypothesis:
      'Hypothesis: the provider\'s value changes identity on every keystroke. Read its code: a new object literal created during render, or a memoised object with the draft in its dependencies. The smallest change is to memoise the value, then type again; if the room list still renders, split the context so the room list reads a value that does not contain the draft.',
  },
};
