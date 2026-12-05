// Lesson i06: Context basics
// (docs/architecture/curriculum.md, Intermediate track;
// docs/architecture/lessons-m13-spec.md section i06). The demos live beside
// this file; the lesson text follows docs/architecture/lesson-spec.md sections
// 2, 5, 6, 10 and 11. One provider puts the current user above the chat room,
// a deep message reads it with useContext, and composition passes children
// through the layout; the Bad variants show a consumer outside the provider
// and the user drilled through five components that do not read it.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { i06Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Picture a room where everyone needs to know who is signed in. One way is
        to write the name on a note and pass it hand to hand: the person at the
        door writes it, every person in between copies it onto a new note, and
        the person at the back finally reads it. If the name changes, every hand
        needs a new note.
      </p>
      <p>
        React&apos;s context is the other way. Put the name on one board above
        the room. Any component below the board can read it directly, and the
        components in between do not need to know it exists. The board is made
        once with a starting value, and a provider is the component that sets
        the current value for the part of the tree below it.
      </p>
      <p>
        The Good demo does this for a chat room: the current user is provided at
        the top, a message deep in the room reads it, and the layout between
        them receives only children. The first Bad demo puts one message outside
        the provider, so it reads the starting value, &quot;Guest&quot;. The
        second Bad demo passes the user through five components that only hand
        it on, and a counter shows the length of that chain.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        A <Term id="context">context</Term> is an object made with{' '}
        <code>createContext(defaultValue)</code>. It has a{' '}
        <Term id="provider">provider</Term>: in React 19 that is the context
        object itself, rendered as{' '}
        <code>{'<CurrentUserContext value={user}>'}</code>; in React 18 it is{' '}
        <code>{'<CurrentUserContext.Provider value={user}>'}</code>. A component
        below the provider reads the nearest value with{' '}
        <code>useContext(CurrentUserContext)</code>. Several providers may exist
        for one context; the nearest one above the consumer wins.
      </p>
      <p>
        The argument to <code>createContext</code> is the{' '}
        <Term id="default-value">default value</Term>. React uses it only when a
        consumer has no provider above it; it is not a fallback for a provider
        whose value is <code>undefined</code>. The default cannot change after
        creation, so a consumer outside every provider always sees it.
      </p>
      <p>
        Passing a value down through components that only forward it is{' '}
        <Term id="prop-drilling">prop drilling</Term>. It works, but every
        intermediate component has to accept and forward the prop, and the
        prop&apos;s name and type become part of every layer.{' '}
        <Term id="composition">Composition</Term> is the alternative for layout:
        a parent passes <code>children</code> to a component such as{' '}
        <code>RoomLayout</code>, and the layout places them without knowing
        which props they carry. Context is the alternative for a value that many
        distant components need; composition is usually better when only the
        shape of the tree matters, and the two work together.
      </p>
      <p>
        The Bad outside-provider demo renders one <code>MessageItem</code>{' '}
        outside the provider. <code>useContext</code> finds no provider above it
        and returns the default, so that item shows &quot;Guest&quot;, while the
        items inside the provider show the current user. The Bad prop-drilling
        demo passes the user prop from the page through <code>ChatShell</code>,{' '}
        <code>RoomPanel</code>, <code>MessageList</code>,{' '}
        <code>MessageGroup</code> and <code>MessageRow</code> to{' '}
        <code>MessageItem</code>; each step raises the &quot;props passed
        through&quot; counter, and none of the five wrappers reads the value.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: one item shows &quot;Guest&quot;</h3>
      <p>
        Select &quot;Bad: one item outside the provider&quot;. Two messages
        inside the provider show the current user, and the message below them
        shows &quot;Guest&quot;. This is the E2E wrong result of the lesson: a
        consumer with no provider above it receives the context default.
      </p>
      <p>
        Why: <code>useContext</code> looks for the nearest provider above the
        component that calls it. The provider in this demo wraps only the first
        list, so the message in the second list has no provider between it and
        the root and reads the default value that{' '}
        <code>createContext</code> was given.
      </p>

      <h3>Bad: the user passed through five components</h3>
      <p>
        Select &quot;Bad: the user passed through five components&quot;. Every
        message shows &quot;props passed through: 5&quot;. The page owns the
        current user, but <code>ChatShell</code>, <code>RoomPanel</code>,{' '}
        <code>MessageList</code>, <code>MessageGroup</code> and{' '}
        <code>MessageRow</code> each take the user as a prop only to pass it to
        the next component.
      </p>
      <p>
        Why: nothing in those five components reads the user, yet each one must
        list it in its props type and forward it. A new field on the user, or a
        second value such as a theme, has to be threaded through the same five
        layers. Composition lets a layout place children without knowing their
        props, and context lets a deep consumer read a value that is provided
        once above it.
      </p>

      <h3>Good: one provider, one deep read</h3>
      <p>
        The Good room renders <code>CurrentUserContext</code> once at the top.
        Every message is below that provider, so every <code>MessageItem</code>{' '}
        reads the same current user. <code>RoomLayout</code> receives only{' '}
        <code>children</code>, so the user never appears in its props or its
        code.
      </p>
    </div>
  );
}

export const i06Lesson: Lesson = {
  id: 'i06',
  track: 'intermediate',
  lab: 'chat',
  title: 'Context basics',
  plainGoal:
    'Provide a value once above a group of components and read it in a deep component, instead of passing it through every component in between.',
  variants: i06Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'React DevTools (nearest provider above)',
      steps: [
        'Select a message in React DevTools > Components and walk up the tree: the nearest CurrentUserContext provider above it supplies the value the message reads.',
        'Compare the Bad variants: in outside-provider the last message has no provider ancestor before the root, while in prop-drilling the current user appears as a prop on every intermediate component.',
        'Select each intermediate component in prop-drilling and read its props: the user prop is present on ChatShell, RoomPanel, MessageList, MessageGroup and MessageRow, even though none of them uses it.',
      ],
    },
    {
      tool: 'Context value in the Components panel',
      steps: [
        'Select a consumer and read its hooks: useContext shows the value the component received, the current user inside the provider and "Guest" for the item outside it.',
        'Select the provider and read its props: value is the current user object, not the default.',
        'In React 18 the provider is CurrentUserContext.Provider; in React 19 the context object itself is the provider, and the older .Provider form still works.',
      ],
    },
  ],
  versions: {
    same: 'createContext, useContext, the rule that the nearest provider above a consumer wins, and the fact that the default value is used only when there is no provider are the same in React 18 and 19. Composition with children is plain React and is unchanged.',
    changed: {
      r18: '<CurrentUserContext.Provider value={user}> … </CurrentUserContext.Provider>',
      r19: '<CurrentUserContext value={user}> … </CurrentUserContext>',
      note: 'React 19 lets the context object render as its own provider. CurrentUserContext.Provider still works, so a React 19 code base may contain either form; the value is read exactly as before.',
    },
    newIn19: true,
    source: 'https://react.dev/blog/2024/12/05/react-19#context-as-a-provider',
  },
  review: [
    {
      snippet: `const UserContext = createContext('Guest');

function Greeting() {
  const name = useContext(UserContext);
  return <p>Hello, {name}</p>;
}

function App() {
  return (
    <div>
      <UserContext value="You">
        <Greeting />
      </UserContext>
      <Greeting />
    </div>
  );
}`,
      question: 'What does the second Greeting show?',
      choices: [
        'Hello, Guest, because it is outside the provider and reads the default',
        'Hello, You, because both Greetings are in the same render',
        'Nothing, because a consumer outside a provider throws an error',
      ],
      answer: 0,
      why: 'The second Greeting has no provider above it, so useContext returns the value passed to createContext, "Guest". Only the first Greeting, inside the provider, sees "You". A missing provider does not throw; it silently uses the default.',
    },
    {
      snippet: `const ThemeContext = createContext('light');

function Badge() {
  const theme = useContext(ThemeContext);
  return <span>{theme}</span>;
}

function App() {
  return (
    <ThemeContext value="dark">
      <ThemeContext value="light">
        <Badge />
      </ThemeContext>
    </ThemeContext>
  );
}`,
      question: 'What does Badge show?',
      choices: [
        'light, because the nearest provider above the consumer wins',
        'dark, because the outermost provider is the owner',
        'light and dark, because both providers are above the badge',
      ],
      answer: 0,
      why: 'A consumer reads the value from the nearest provider above it. The inner provider is closer to Badge, so Badge reads "light" even though the outer provider still provides "dark" to other consumers.',
    },
  ],
  learnMore: `I am learning React (intermediate level). Explain context, providers, the default value and composition, and when to use context instead of prop drilling. I understand function components, props, state, rendering and the idea that data flows down the tree.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a consumer outside its provider, and a value drilled through components that do not use it), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['data-flow'],
  pitfalls: ['value-is-default'],
  // The section names the locate and owner steps.
  troubleshooting: {
    locate:
      'Locate: pick the component that shows the wrong value in React DevTools and walk up the Components tree. If the nearest provider above it has the expected value, the consumer is inside that provider; if no provider appears before the root, the component is outside and receives the context default. In the source, check the provider boundaries and look for a second createContext call or a provider that wraps a sibling branch instead of this component.',
    owner:
      'Owner: the value is owned by the component that holds the current user and renders the provider. Find that component first, then check that every consumer sits below its provider and imports the same context object. Composition is the fix when the only problem is a layout in the middle forwarding props; context is the fix when distant components need the same value and the intermediate layers should not know about it.',
  },
};
