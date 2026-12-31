// Lesson i12: Debug kit 3 and intermediate capstone (docs/architecture/
// curriculum.md, Intermediate track; docs/architecture/lessons-m14-spec.md
// section i12). The demos live beside this file; the lesson text follows
// docs/architecture/lesson-spec.md sections 2, 5, 6, 9, 10 and 11. The Good
// Team Chat follows every intermediate rule; the Bad app seeds one bug from
// each earlier lesson, and the What breaks section hides the six answers behind
// a Bug hunt list of <details> items.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { i12Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A flight simulator is a training tool because it puts several failures
        into one flight on purpose. The pilot does not learn one warning at a
        time; they practise the same method until every warning leads them to a
        place to look. This lesson is the intermediate track&apos;s simulator
        flight.
      </p>
      <p>
        The Bad demo is one small Team Chat with six planted bugs, one from each
        earlier lesson. The room list redraws while you type a draft. Rooms you
        left keep sending messages, so old rooms keep turning up in the feed. The
        people count is one step behind. Closing the room details drops your
        place in the page. Breaking the reactions widget takes the whole chat
        away, and hiding the draft box makes the composer stop. Nothing crashes
        the lesson page: each bug shows a wrong result you can see and name.
      </p>
      <p>
        The Good demo is the same chat with every rule back in place (it has no
        reactions widget and no draft-box button, so those two bugs can only be
        tried in the Bad demo). Compare
        the two when a symptom is hard to name: the difference is one rule at a
        time. The six answers are hidden in the Bug hunt list below. Try the
        seven-step method from the debugging lessons first, and open an answer
        only when you want to check your reasoning.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        The capstone combines the patterns of the intermediate track in one
        tree: context values that are memoised and split by what changes, a
        custom hook around a live socket with its unsubscribe cleanup, derived
        counts calculated during render, refs for the element that owns focus,
        one error boundary per widget, and every hook called on every render.
        Each seeded bug breaks exactly one of those patterns, so the tools can
        point at the component that owns it.
      </p>
      <p>
        The React DevTools <Term id="profiler">Profiler</Term> records a session
        and lists each commit. Its{' '}
        <Term id="profiler-flamegraph">flamegraph</Term> shows one commit at a
        time as the component tree, one bar per component: grey bars did not
        render, and a wider coloured bar took longer. The ranked chart lists the
        components that rendered in that commit, slowest first. A bar for a component that should not have rendered
        is the first clue, and the time is the second: a wide bar in a commit
        that happens on every keystroke names the expensive re-render.
      </p>
      <p>
        Selecting a component in a recorded commit opens{' '}
        <Term id="why-did-this-render">Why did this render?</Term>. It lists what
        changed for that component: new props, new state, a context value whose
        identity changed, or the parent rendering again. The answer is the{' '}
        <Term id="render-cause">render cause</Term>, and it decides the fix: a
        new context object asks for a memoised or split context, while a parent
        render asks whether the child needed to be a child of that state at all.
        <Term id="highlight-updates">Highlight updates</Term> draws the same
        story live, before recording: a box around a component means it
        re-rendered, so the room list lighting up on every keystroke is visible
        without a Profiler session.
      </p>
      <p>
        The other three tools answer the rest. The Timeline puts render, commit,
        effect run, cleanup and setState lines in order, which shows a missing
        cleanup or an effect that writes state after the commit. The State &amp;
        leaks tab lists every live timer, listener, request and subscription with
        its owner, so a <Term id="resource-leak">resource leak</Term> stays
        visible after its component is gone. <Term id="strict-mode">StrictMode</Term>{' '}
        runs render twice and runs effect setup, cleanup and setup again in
        development, so a missing cleanup or a hook that changes its position
        shows up on the first mount instead of after a chance interaction. It does
        not reveal a hook behind a condition on its own: that one fails only when
        the condition changes.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <p>
        Six bugs, one per earlier lesson. Each item starts with the symptom to
        look for, then the seven steps filled in for that bug, then the question
        you could hand to an AI agent. Open one at a time on the Bad &quot;six
        seeded bugs&quot; variant.
      </p>

      <details>
        <summary>1. The room list re-renders while typing (i07)</summary>
        <p>
          <strong>Symptom.</strong> Type one character into &quot;Draft
          message&quot; and the line &quot;Room list renders&quot; climbs, even
          though the room list shows the same room. With Highlight updates on,
          the rooms section lights up on every keystroke.
        </p>
        <p>
          <strong>1. Describe.</strong> Expected: the room list stays still while
          the draft changes. Actual: its render count rises with every
          keystroke, together with the composer.
        </p>
        <p>
          <strong>2. Locate.</strong> The rooms section; its text changes even
          though the selected room did not.
        </p>
        <p>
          <strong>3. Owner.</strong> The app component creates the context value
          during its render; the room list is a consumer of that context, so the
          app decides when consumers see a change.
        </p>
        <p>
          <strong>4. Inspect.</strong> React DevTools &gt; Components: select the
          app, then the room list. The app holds the draft state, and the context
          value it provides is a new object after every keystroke; the room
          list&apos;s hook panel shows it consumes that context.
        </p>
        <p>
          <strong>5. Order.</strong> A key press calls setDraft; the app renders,
          builds a new value object, and React compares it with the previous
          value. The identities differ, so every consumer renders.
        </p>
        <p>
          <strong>6. One hypothesis.</strong> The value is new on every render.
          Memoise it and split it so the room list is not a consumer of the
          draft; type again and the room list count stays put.
        </p>
        <p>
          <strong>7. Prevent.</strong> Keep each context value memoised with only
          the values it carries, split fast-changing values into their own
          context, and add a test that types and asserts the room list does not
          render again.
        </p>
        <p>
          <strong>Ask an AI agent.</strong> &quot;Typing in my React chat
          re-renders a room list that reads a context value. The provider builds
          the value as an object literal during render. Why does that re-render
          the consumer, and how should I split or memoise the value?&quot;
        </p>
      </details>

      <details>
        <summary>2. Rooms you left keep sending messages (i09)</summary>
        <p>
          <strong>Symptom.</strong> Switch room once and wait: messages from the
          old room still arrive, and &quot;Messages received&quot; grows faster
          than one message per tick. The State &amp; leaks tab lists one more
          live subscription per room you visited.
        </p>
        <p>
          <strong>1. Describe.</strong> Expected: one socket for the room on
          screen, one new message per tick. Actual: every visited room keeps its
          socket, so several sockets write into the same list.
        </p>
        <p>
          <strong>2. Locate.</strong> The live messages section; the room select
          says one room, while the list contains lines from another.
        </p>
        <p>
          <strong>3. Owner.</strong> The app component&apos;s effect starts the
          socket, so that effect owns stopping it.
        </p>
        <p>
          <strong>4. Inspect.</strong> React DevTools &gt; Components: select the
          app and read its messages state. In State &amp; leaks, each live
          subscription is a resource owned by the same component, and the count
          rises with every switch.
        </p>
        <p>
          <strong>5. Order.</strong> Timeline: on a room change there is an
          effect run line for the new socket, but no cleanup line before it. The
          old interval is still alive, so both listeners run on the next tick.
        </p>
        <p>
          <strong>6. One hypothesis.</strong> The effect returns nothing. Return
          the unsubscribe function from fakeSocket and switch twice: one socket
          stays alive and one message arrives per tick.
        </p>
        <p>
          <strong>7. Prevent.</strong> Pair every subscribe with an unsubscribe
          in the same effect, keep StrictMode on because it exposes a missing
          cleanup on mount, and assert the number of live subscriptions in a
          test.
        </p>
        <p>
          <strong>Ask an AI agent.</strong> &quot;My React chat subscribes to a
          room in useEffect, but after switching rooms messages from the old
          room keep arriving and the same message is delivered more than once.
          The effect depends on room. What is missing?&quot;
        </p>
      </details>

      <details>
        <summary>3. The people count is one step behind (i02)</summary>
        <p>
          <strong>Symptom.</strong> The first paint says &quot;People online:
          0&quot; while two people are marked online, and the line &quot;Old
          presence count on screen&quot; counts the stale renders. Toggling a
          person shows the old count for one commit before it catches up.
        </p>
        <p>
          <strong>1. Describe.</strong> Expected: the count always matches the
          people list in the same render. Actual: the count is a second copy
          that an effect fills in after the commit.
        </p>
        <p>
          <strong>2. Locate.</strong> The people section: the list and the count
          disagree for one frame.
        </p>
        <p>
          <strong>3. Owner.</strong> The app owns both the users state and the
          count state; the effect that copies one into the other is the second
          writer.
        </p>
        <p>
          <strong>4. Inspect.</strong> React DevTools &gt; Components: the app
          has a users state and a separate count state. On the first render the
          count is 0 while the users list already has two online people.
        </p>
        <p>
          <strong>5. Order.</strong> Timeline: render with the old count, commit,
          effect run, setState, then a second render and commit with the copied
          count. The first commit is the frame the learner sees.
        </p>
        <p>
          <strong>6. One hypothesis.</strong> The count does not need to be
          state. Calculate it from the users list during render, remove the
          effect, and toggle a person: the count changes in the same commit.
        </p>
        <p>
          <strong>7. Prevent.</strong> Keep derived values out of state, keep the
          extra render out of the Timeline, and test that the count matches the
          list after an action.
        </p>
        <p>
          <strong>Ask an AI agent.</strong> &quot;In my React app a people-online
          count is stored in state and copied from the users list by useEffect.
          The screen shows the old count for a moment after a presence change.
          Why, and what should I calculate during render instead?&quot;
        </p>
      </details>

      <details>
        <summary>4. Closing the room details loses your place (i04)</summary>
        <p>
          <strong>Symptom.</strong> Open the room details, then press Close. The
          dialog disappears, but the next Tab does not go to the button that opened the
          dialog; the browser reports
          focus on the page body.
        </p>
        <p>
          <strong>1. Describe.</strong> Expected: focus returns to &quot;Open
          room details&quot;. Actual: focus falls back to the page body when the
          focused dialog is removed.
        </p>
        <p>
          <strong>2. Locate.</strong> The room details section and the browser
          focus ring; the dialog is gone and no control has focus.
        </p>
        <p>
          <strong>3. Owner.</strong> The room details component owns the dialog
          and the button that opened it, so it owns returning focus.
        </p>
        <p>
          <strong>4. Inspect.</strong> In the Console, read{' '}
          <code>document.activeElement</code> after Close: it is{' '}
          <code>document.body</code>. React DevTools shows the dialog component
          still mounted with its open state false.
        </p>
        <p>
          <strong>5. Order.</strong> Close removes the focused button from the
          DOM; the browser moves focus to the body, and nothing puts it back on
          the opener.
        </p>
        <p>
          <strong>6. One hypothesis.</strong> Keep a ref to the opener and focus
          it after the close commits. Close again and read activeElement: it is
          the opener.
        </p>
        <p>
          <strong>7. Prevent.</strong> Return focus whenever a dialog closes, and
          test the keyboard path: open, close, then check activeElement or Tab
          order.
        </p>
        <p>
          <strong>Ask an AI agent.</strong> &quot;My React dialog moves focus to
          its first field when it opens, but after I close it focus is on the page body,
          not on the opener. How do I return focus to the button that
          opened the dialog?&quot;
        </p>
      </details>

      <details>
        <summary>5. One broken widget takes the whole chat (i10)</summary>
        <p>
          <strong>Symptom.</strong> Press &quot;Break the reactions widget&quot;
          and the whole Team Chat disappears, replaced by one fallback message.
          The room list, composer and live messages go with it.
        </p>
        <p>
          <strong>1. Describe.</strong> Expected: only the reactions widget shows
          a fallback while the rest keeps working. Actual: the fallback replaces
          every widget.
        </p>
        <p>
          <strong>2. Locate.</strong> The whole chat below the lesson intro, not
          one section: this is the size of the boundary, not the widget.
        </p>
        <p>
          <strong>3. Owner.</strong> The nearest error boundary owns the
          fallback. Here the only boundary is around the whole chat, so it owns
          every widget&apos;s error.
        </p>
        <p>
          <strong>4. Inspect.</strong> React DevTools &gt; Components: open the
          tree around the reactions section. There is a boundary above the app
          and none between the app and the reactions widget.
        </p>
        <p>
          <strong>5. Order.</strong> The click sets broken state; the next render
          throws during render; React walks up to the nearest boundary, which
          swaps out its entire subtree.
        </p>
        <p>
          <strong>6. One hypothesis.</strong> Each widget needs its own boundary.
          Wrap the reactions widget separately, break it again, and only that
          section shows the fallback.
        </p>
        <p>
          <strong>7. Prevent.</strong> Put a boundary around each independent
          widget, test that the other widgets stay mounted when one throws, and
          keep the boundary close to the widget it protects.
        </p>
        <p>
          <strong>Ask an AI agent.</strong> &quot;I have one error boundary
          around my whole React chat. When one widget throws during render, the
          whole app shows the fallback. How should I place boundaries so only the
          broken widget is replaced?&quot;
        </p>
      </details>

      <details>
        <summary>6. Hiding the draft box stops the composer (i08)</summary>
        <p>
          <strong>Symptom.</strong> Press &quot;Hide draft box&quot;. The
          composer is replaced by a fallback that says &quot;Rendered fewer
          hooks than expected&quot;, and the rest of the chat keeps working.
        </p>
        <p>
          <strong>1. Describe.</strong> Expected: the extra field disappears and
          the composer keeps working. Actual: React throws because the hook list
          changed between renders.
        </p>
        <p>
          <strong>2. Locate.</strong> The composer section; the message names the
          component whose hook list changed.
        </p>
        <p>
          <strong>3. Owner.</strong> The composer owns its hooks; a hook behind a
          condition makes the number and order of hooks depend on state.
        </p>
        <p>
          <strong>4. Inspect.</strong> React DevTools &gt; Components: read the
          composer&apos;s hooks before the click (the context from useChat and
          two State entries). The click replaces the composer with the fallback,
          so compare that list with the source.
        </p>
        <p>
          <strong>5. Order.</strong> The first render calls useState twice: the
          show-box state and the extra state (useChat reads a context, which
          takes no place in React&apos;s list of state hooks). Hiding the box
          calls only the first, so React finds fewer hooks than before and
          throws.
        </p>
        <p>
          <strong>6. One hypothesis.</strong> Call every hook unconditionally and
          branch inside the render output instead. Hide the box again: the
          composer stays up and the fallback does not appear.
        </p>
        <p>
          <strong>7. Prevent.</strong> Keep hooks in the same order on every
          render, enable the rules-of-hooks lint rule, and keep a test that
          toggles the conditional UI.
        </p>
        <p>
          <strong>Ask an AI agent.</strong> &quot;My React component throws
          &apos;Rendered fewer hooks than expected&apos; after I hide a section
          with a useState inside an if. Why does hiding the section change the
          hook list, and how do I keep the hook order stable?&quot;
        </p>
      </details>
    </div>
  );
}

export const i12Lesson: Lesson = {
  id: 'i12',
  track: 'intermediate',
  lab: 'chat',
  title: 'Debug kit 3 and intermediate capstone',
  plainGoal:
    'Hunt the six seeded bugs in a small Team Chat app with the Profiler, "Why did this render?", Highlight updates and the Leaks tab, then check the same app with every rule in place.',
  variants: i12Variants,
  controls: ['mount', 'strict', 'slowNetwork', 'step'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Profiler flamegraph and ranked chart',
      steps: [
        'Open React DevTools > Profiler, press Record, type one character in the Bad draft box, then press Stop.',
        'Select the commit that the keystroke produced. The flamegraph shows the component tree for that commit; a coloured (not grey) bar for the room list means it rendered, and that is the bug.',
        'Open the ranked chart: it lists the components that rendered in this commit, slowest first. The room list is in it for every keystroke commit, which says the work repeats rather than happening once.',
      ],
    },
    {
      tool: '"Why did this render?"',
      steps: [
        'With the same recorded commit selected, click the room list bar and open the "Why did this render?" panel.',
        'Read the reason: "Context changed" with the context name, or new props/new state. A context reason points at the provider value, not at the room list itself.',
        'Select the app component in the same commit and compare: its draft state changed, and it created a new context value. That is the render cause the room list inherited.',
      ],
    },
    {
      tool: 'Highlight updates',
      steps: [
        'In React DevTools > Components settings, tick "Highlight updates when components render".',
        'Switch to the Good variant and type: the room list is not outlined, because it was passed in as children and does not read the draft. Other sections still render, because the component that holds the draft creates them. Switch to the Bad variant and type: the room list is outlined too.',
        'Use the outlines as a map, then open the Profiler for the same interaction when you need the reason or the time rather than just the fact that a component rendered.',
      ],
    },
    {
      tool: 'Leaks tab',
      steps: [
        'Open the demo tab "State & leaks" and find the Alive resources list.',
        'In the Bad variant, switch room twice: each switch leaves another subscription alive for the same app component, and the old rooms keep sending.',
        'Switch to the Good variant and repeat: one subscription is alive, labelled with the current room. A resource whose owner unmounted would be marked as a leak; here the owner is alive, so the count itself is the clue.',
      ],
    },
  ],
  versions: {
    same: 'The React DevTools Profiler, the Components panel, "Why did this render?", Highlight updates and this demo\'s State & leaks tab work the same way with React 18 and 19: the Profiler records each commit, and the panels read the same component tree, hooks and render causes. The bugs in this capstone come from the render and effect model, which did not change between the two versions.',
    source: 'https://react.dev/reference/react/Profiler',
  },
  review: [
    {
      snippet: `function Chat({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState('');

  return (
    <ChatContext value={{ draft, setDraft }}>
      {children}
    </ChatContext>
  );
}`,
      question:
        'The room list passed into Chat as children reads ChatContext but never uses the draft, yet it re-renders on every keystroke. Why?',
      choices: [
        'The context value is a new object on every render, so every consumer sees a changed value',
        'setDraft is recreated on every render, so React must re-render the children',
        'A context provider always re-renders every component in the page',
      ],
      answer: 0,
      why: 'React compares a context value with Object.is, and an object literal is a new identity every render. The room list consumes the context, so it renders even though its part of the value did not change. Memoise the value and split the draft into its own context so the room list is not a consumer of it.',
    },
    {
      snippet: `useEffect(() => {
  const socket = fakeSocket(room);
  socket.subscribe((message) => {
    setMessages((current) => [...current, message]);
  });
}, [room]);`,
      question:
        'After switching rooms, messages from the old room keep arriving and each tick adds more than one line. What is missing?',
      choices: [
        'The effect returns no unsubscribe cleanup, so every room switch leaves its socket alive',
        'The effect needs an empty dependency array so it runs only once',
        'fakeSocket can only be called from an event handler, not from an effect',
      ],
      answer: 0,
      why: 'The effect starts a subscription on every room change and returns nothing, so React never closes the previous socket. The cleanup must call the unsubscribe function returned by subscribe. An empty dependency array would still leak on room changes, and fakeSocket is designed to be called from an effect.',
    },
  ],
  learnMore: `I am learning React (intermediate level). Explain how to debug a small React chat app with the React DevTools Profiler flamegraph and ranked chart, "Why did this render?", Highlight updates and the Leaks tab.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a new context value object on every render, and a subscription with no cleanup), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['identity', 'effects-sync', 'ownership'],
  pitfalls: [
    'everything-rerenders-when-typing',
    'handler-fires-many-times',
    'derived-value-out-of-sync',
    'focus-lost-after-close',
    'whole-page-blank',
    'hooks-count-changed',
  ],
  // All seven steps, worked once for the seeded subscription bug: the one bug
  // the "ask an AI agent" box above is built from.
  troubleshooting: {
    describe:
      'Worked example, the missing unsubscribe: expected one new live message per tick, from the room on screen. Actual: after switching room, messages from the old room still arrive, the live list grows faster than one line per tick, and the State & leaks tab shows another live subscription for every room that was visited.',
    locate:
      'The live messages section. The room select shows the new room, while the list still receives lines from the old one, so the subscription, not the room label, is wrong.',
    owner:
      'The app component renders the room select and its effect starts the room socket, so that effect owns the subscription and must stop it. A socket started by an effect is not owned by the room list or by the feed that displays it.',
    inspect:
      'React DevTools > Components: select the app and read its messages state; every tick appends to the same list. In State & leaks, read the alive resources: there is one subscription per visited room, all owned by the same app component, and the count stays after the room changes.',
    order:
      'Timeline: on mount there is an effect run line for room one. On a room change there is a new effect run line but no cleanup line before it, so the first socket was never closed. The next interval tick reaches both sockets and both listeners call setMessages.',
    hypothesis:
      'The effect returns nothing. Return the unsubscribe function from fakeSocket as the cleanup, switch rooms twice, and tick once: one subscription stays alive, labelled with the current room, and exactly one message arrives.',
    prevent:
      'Pair every subscribe with an unsubscribe in the same effect, keep StrictMode on because the double setup exposes a missing cleanup on the first mount, and add a test that switches rooms and asserts one alive subscription and one copy per message.',
  },
};
