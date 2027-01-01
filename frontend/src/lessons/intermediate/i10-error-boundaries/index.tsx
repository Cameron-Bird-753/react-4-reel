// Lesson i10: Error boundaries (docs/architecture/curriculum.md, Intermediate
// track; docs/architecture/lessons-m14-spec.md section i10). The demos live
// beside this file; the lesson text follows docs/architecture/lesson-spec.md
// sections 2, 5, 6, 10 and 11. An error boundary is a class component that
// catches a render error in its subtree and shows a fallback; it cannot catch
// an error thrown later in a click handler or an async callback.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { i10Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A ship is built with watertight doors. If one compartment floods, the
        crew closes that door and the rest of the ship keeps floating. Nobody
        expects one leak to sink every room at once.
      </p>
      <p>
        A chat screen is like that ship: a room header, the live messages, the
        reactions and the composer are separate parts. If one part crashes
        while it is being drawn, React stops the whole screen unless there is a
        wall around that part. A wall like that is called an error boundary. It
        catches the crash, shows a small &quot;this part is broken&quot; panel
        instead, and leaves the other parts alone.
      </p>
      <p>
        The Good demo puts every widget behind its own wall. Break the
        reactions widget and only that widget shows the fallback; the room
        header still sends messages and the composer still works. The first Bad
        demo puts one wall around everything, so one broken widget replaces the
        whole panel. The second Bad demo shows the wall that cannot catch a
        click: an error thrown in a button handler flies straight past the
        boundary, and only the browser&apos;s window sees it.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        An <Term id="error-boundary">error boundary</Term> is a class component
        that implements <code>static getDerivedStateFromError</code> (and
        optionally <code>componentDidCatch</code>). When a descendant throws
        while React is rendering, during a lifecycle method or in a
        constructor, React unwinds to the nearest boundary and renders its{' '}
        <Term id="fallback">fallback</Term> in place of the subtree. The Good
        demo has one <code>WidgetBoundary</code> per widget: breaking the
        reactions widget replaces only that subtree, and its &quot;Try
        again&quot; button clears the stored message and remounts the children
        with a fresh key.
      </p>
      <p>
        A <Term id="render-error">render error</Term> is an error thrown while
        React calculates the next UI. A boundary sees errors thrown there, and
        in the lifecycle methods and effects React runs for that UI. An <Term id="event-handler-error">event-handler error</Term> is
        thrown later, when the user clicks: the click is not part of a render,
        so the boundary&apos;s catch never applies and the error reaches the
        browser&apos;s window. The Bad boundary-misses-handler demo shows
        exactly this: the fallback stays empty, and the demo&apos;s own window
        error listener prints &quot;Reached window, not the boundary&quot;.
        Async work such as a rejected promise or a timer callback behaves the
        same way.
      </p>
      <p>
        The Bad one-boundary-for-all demo has a single <code>PanelBoundary</code>{' '}
        around the room header, the reactions and the members. When the
        reactions widget throws, React replaces the boundary&apos;s whole
        subtree, so all three widgets disappear together. Boundaries also do
        not catch errors thrown inside the boundary itself, and there is no
        boundary at the root unless you add one. Put a boundary around smaller
        independent pieces, give each a fallback and a reset, and catch handler
        and async errors where they happen.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: one boundary for everything</h3>
      <p>
        Select &quot;Bad: one boundary for everything&quot; and click
        &quot;Break the reactions widget&quot;. The room header, the reactions
        and the members disappear at once and one fallback replaces them; the
        Console shows the error and names the single boundary, PanelBoundary,
        as the one React used.
      </p>
      <p>
        Why: React does not restart the one widget that threw. It unwinds to
        the boundary and swaps out everything that boundary owns. With one
        boundary around the whole panel, the fallback is the whole panel.
      </p>

      <h3>Bad: the boundary misses a click-handler error</h3>
      <p>
        Select &quot;Bad: the boundary misses a click-handler error&quot; and
        click &quot;Send the message&quot;. The fallback never appears, the
        composer stays on screen, and the line under it changes to{' '}
        <em>Reached window, not the boundary: The message could not be
        sent.</em>
      </p>
      <p>
        Why: the throw happens in <code>onClick</code>, after React has
        rendered and committed the screen. A boundary catches errors thrown
        while React renders its subtree or runs its effects, not in event
        handlers, so this one travels past it to the browser&apos;s window. The demo&apos;s window error listener
        catches it there and calls <code>preventDefault</code>; the handler
        itself needs a <code>try/catch</code>, as the Good composer shows.
      </p>

      <h3>Good: one boundary per widget, plus a reset</h3>
      <p>
        Select the Good variant and click &quot;Break the reactions
        widget&quot;: only the reactions widget shows &quot;This widget
        stopped&quot;. The room header still sends messages, the composer still
        catches its empty-message error, and &quot;Try again&quot; remounts the
        reactions widget with fresh state so the demo works again.
      </p>
    </div>
  );
}

export const i10Lesson: Lesson = {
  id: 'i10',
  track: 'intermediate',
  lab: 'chat',
  title: 'Error boundaries',
  plainGoal:
    'Put a boundary around each widget so one render error shows a fallback instead of blanking the page, and catch handler errors where they happen.',
  variants: i10Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Console error: which component threw',
      steps: [
        'Reproduce the error and read the Console: React 19 prints the error, then "The above error occurred in the <FragileReactions> component." and a sentence naming the boundary it used.',
        'Start at the component that threw and walk up the tree (in the source or in React DevTools) to the boundary the message names. Everything inside that boundary is replaced by the fallback.',
        'In the Good variant that part is one widget; in the Bad one-boundary-for-all variant it is the whole panel, which is why every widget disappears.',
      ],
    },
    {
      tool: 'React DevTools: the boundary in the tree',
      steps: [
        'Open React DevTools > Components and find the boundary: WidgetBoundary in the Good demo, PanelBoundary in the Bad one. The widget that broke is no longer under it; the fallback is there instead.',
        'Select the boundary and read its state: it holds the error message that the fallback renders. In the Good demo each widget has its own WidgetBoundary; in the Bad demo all widgets share one PanelBoundary.',
        'Click "Try again" in the Good demo and watch the boundary state clear and the widget mount again in the Components tree.',
      ],
    },
  ],
  versions: {
    same: 'Error boundaries are class components in both React 18 and 19: a component with static getDerivedStateFromError (and optionally componentDidCatch) catches errors thrown by its descendants during render, in a lifecycle method or in a constructor, and renders a fallback. An error thrown in an event handler or in async work escapes the boundary in both versions; handlers need their own try/catch.',
    changed: {
      r18: 'In development, React 18 shows a render error caught by a boundary several times: the browser reports it as an uncaught error (twice, because React tries the render again), and then React logs "The above error occurred in the ... component" with a component stack.',
      r19: 'React 19 logs one console.error for the caught error, and createRoot accepts onCaughtError and onUncaughtError callbacks so an application can report an error caught by a boundary and one that no boundary caught.',
      note: 'The boundary class and getDerivedStateFromError work the same in both versions; only the development logging and the root error callbacks changed. Verify the details on the linked page before relying on them.',
    },
    source: 'https://react.dev/blog/2024/12/05/react-19#error-handling',
  },
  review: [
    {
      snippet: `function ChatPanel() {
  function send() {
    throw new Error('Cannot send');
  }

  return (
    <ErrorBoundary>
      <button onClick={send}>Send</button>
    </ErrorBoundary>
  );
}`,
      question:
        'Clicking Send logs "Cannot send" to the Console and the fallback never appears. Why?',
      choices: [
        'The error is thrown in a click handler, which is not a render, so the boundary never sees it and it reaches the window',
        'The ErrorBoundary needs a key prop before it can catch an error',
        'The button needs a type="button" attribute before its handler can throw',
      ],
      answer: 0,
      why: 'The render succeeds; the throw happens later, inside the onClick callback. React unwinds render errors to a boundary, but an event handler runs outside that render, so the error passes the boundary and is reported to the browser. The fix is a try/catch in send (and a message the user can see), not another boundary.',
    },
    {
      snippet: `function TeamChat() {
  return (
    <ErrorBoundary fallback={<p>The chat is broken.</p>}>
      <RoomHeader />
      <Messages />
      <Composer />
    </ErrorBoundary>
  );
}`,
      question:
        'One bad message makes Messages throw during render, and the header and composer disappear too. What is the smallest fix?',
      choices: [
        'Wrap each widget in its own boundary, so the failing one shows a fallback while the others keep rendering',
        'Move the ErrorBoundary outside TeamChat, so it catches more errors',
        'Add a key to Messages so React remounts it instead of throwing',
      ],
      answer: 0,
      why: 'A boundary replaces its entire subtree with the fallback. With one boundary around all three widgets, a throw in Messages takes the header and composer with it. One boundary per widget keeps the failure local, and a Try again reset can remount just that widget. A key remounts a component but does not turn a render error into a fallback.',
    },
  ],
  learnMore: `I am learning React (intermediate level). Explain error boundaries and what they do not catch. I understand components, props, state, rendering, effects and event handlers.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (one boundary around all the widgets together, and a boundary expected to catch a click-handler error), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: [],
  pitfalls: ['whole-page-blank', 'boundary-does-not-catch'],
  // The section names the describe, locate and prevent steps.
  troubleshooting: {
    describe:
      'Describe: name the widget you expected to see and the exact action that broke it. In the Bad one-boundary-for-all demo, click "Break the reactions widget": expected one fallback in place of the reactions, actual a fallback where the header, the reactions and the members used to be. Say which widget threw and which parts vanished with it.',
    locate:
      'Locate: the Console message names the component that threw and the boundary React used; in React DevTools > Components that boundary holds the fallback where the widgets used to be. If no boundary could catch the error, React removes the whole tree and the page goes blank instead.',
    prevent:
      'Prevent: wrap independent widgets in their own boundary with a fallback and a Try again reset, and catch errors that happen outside render (click handlers, promises, timers) where they happen. Add a test that breaks one widget and asserts the other widgets still render.',
  },
};
