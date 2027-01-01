// Lesson r08: Reading diffs and pull requests (docs/architecture/curriculum.md,
// Reading & Reviewing track; docs/architecture/lessons-m11-spec.md section r08).
// The demos live beside this file; the lesson text follows docs/architecture/
// lesson-spec.md sections 2, 5, 6, 10 and 11. The skill is reading a React diff
// for behaviour - effects, state, keys and dependencies - before style, so a
// rename cannot hide a change the user will feel.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { r08Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Two people edit the same letter and turn on track changes. Most marks are small:
        a word renamed, a sentence moved, a line re-wrapped. One mark changes what the
        letter says. If you read the changes one by one, the big one is easy to miss among
        the tidy ones; if you read what the letter now says, you find it.
      </p>
      <p>
        A pull request is a branch of code offered for review, and its diff is the tracked
        changes between the branch and the code it would replace. The diff is exact: every
        removed line, every added line, and a little context around them. What it does not
        do is tell you which lines matter. A long rename can look just as busy as a new
        timer that never stops.
      </p>
      <p>
        So read the diff by behaviour. Ask four questions of every React change. A new
        effect &mdash; code that starts something outside React, such as a timer or a
        subscription &mdash; is there a cleanup that stops it? A new piece of state &mdash;
        the value the screen is drawn from &mdash; who owns it? A changed key &mdash; the
        name React uses to recognise a row in a list &mdash; does each row keep its
        identity? A new dependency &mdash; a value the effect reads &mdash; does the list
        match what the effect uses? Then, in a real project, run the branch and check what
        the diff suggests.
      </p>
      <p>
        The Good demo shows a small Chat diff. Pick one of the four questions and the lines
        that answer it are marked, and a short review records three comments. The Bad demo
        shows a diff that reads as a rename and a refactor; &quot;Show what changed in
        behaviour&quot; reveals the interval without cleanup and the key that became the
        list index.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        A <Term id="diff">diff</Term> in the unified format lists the files it touches,
        then one or more hunks. The <code>@@</code> header gives the line range in the old
        and the new file; a line starting with <code>-</code> was removed, a line starting
        with <code>+</code> was added, and a line starting with a space is context that did
        not change. A <Term id="pull-request">pull request</Term> shows the branch&apos;s
        commits and that diff against its base branch, and it is where review happens
        before the change lands.
      </p>
      <p>
        Read the hunks in file order and name the behaviour each one changes. A new
        effect is a resource: find what it starts, then find the cleanup that stops it, and
        ask whether StrictMode&apos;s double setup would reveal the missing stop. A new
        state value needs one owner: find the component that calls <code>useState</code>,
        and check that no other component keeps a second copy. A key is identity: a key
        that changed from an item id to the array index makes rows keep the state of their
        position after a sort or an insert. A dependency list must match the values the
        effect reads; a new dependency that is missing shows an old value, and a new object
        or function dependency runs the effect on every render.
      </p>
      <p>
        A <Term id="review-comment">review comment</Term> is one finding, anchored to the
        file and line it is about: what you expect, what the hunk does instead, and the
        smallest change that would settle it. Style comments are fine when the team wants
        them, but they must not crowd out the behaviour question, especially in a diff
        whose size comes from renames. Approve a rename only after you have checked the
        lines that are not only a new name.
      </p>
      <h3>Checklist: questions to ask of a diff</h3>
      <ul>
        <li>
          <strong>New effect &mdash; is there a cleanup?</strong> What does it start, what
          stops it, and does the cleanup cover a room change and an unmount?
        </li>
        <li>
          <strong>New state &mdash; who owns it?</strong> Which component calls{' '}
          <code>useState</code>, and is there a second copy that can drift?
        </li>
        <li>
          <strong>Key change &mdash; does identity survive?</strong> Does each row carry
          its own id, or does it take the position after a sort or an insert?
        </li>
        <li>
          <strong>New dependency &mdash; is the deps list right?</strong> Does it match the
          values the effect reads, without a fresh object or function on every render?
        </li>
      </ul>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: a diff that looks fine</h3>
      <p>
        Select &quot;Bad: looks fine&quot;. The diff renames <code>MessageList</code> to{' '}
        <code>ChatMessageList</code>, renames <code>MessageRow</code> to{' '}
        <code>ChatRow</code> and adds a small hook. The summary says &quot;rename and
        refactor, no behaviour change&quot;. Most of the diff really is a rename, which is
        what makes it convincing. It shows one file only: before approving, also check that
        every importer of <code>MessageList</code> was updated and that{' '}
        <code>ChatRow.tsx</code> exists. Click &quot;Show what changed in behaviour&quot; and two
        findings appear. That reveal is the lesson&apos;s wrong result: a change that reads
        as harmless hides two user-visible bugs.
      </p>
      <h4>Hidden change 1: an interval with no cleanup</h4>
      <p>
        The new <code>usePresenceRefresh</code> starts{' '}
        <code>setInterval(refreshPresence, 5000)</code> in an effect and returns nothing.
        The demo only shows the diff text, so none of this runs here. In the running app
        the Chat would refresh presence while it is open, which looks like the feature,
        but no cleanup ever clears the timer, so each mount would add another one and the
        calls would continue after the panel unmounts.
      </p>
      <h4>Hidden change 2: the list key became the index</h4>
      <p>
        The same change moves the row key from <code>message.id</code> to{' '}
        <code>index</code>. While the list only grows at the end, nothing looks wrong. Add
        a message at the top or reorder the list and each row keeps the component state of
        its old position, so an open editor, a hover or focus lands on a different message.
        React keeps the rows mounted and only changes their content, so nothing remounts
        to give the mistake away.
      </p>
      <p>
        The Good variant asks the same four questions of a clean change. Its effect returns
        its unsubscribe, its draft state has one owner, its key change goes from index to{' '}
        <code>message.id</code>, and its deps list contains the room the effect reads. The
        lesson is not that every diff is hiding a bug; it is that a diff must be read for
        behaviour, and a rename is exactly the kind of noise that hides one.
      </p>
    </div>
  );
}

export const r08Lesson: Lesson = {
  id: 'r08',
  track: 'reading',
  lab: 'chat',
  title: 'Reading diffs and pull requests',
  plainGoal:
    'Read a React diff by behaviour - effects, state, keys and dependencies - before style, so a change that looks like a rename cannot hide a bug.',
  variants: r08Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'The diff, read by behaviour before style',
      steps: [
        'Read the file headers and each hunk in order. Name what the change does to the component, not only what names or formatting it touches.',
        'For every added effect find the cleanup; for every new state value find the owner; for every key ask what identity it carries; for every dependency list check it against the values the effect reads.',
        'List the lines that change behaviour separately from the renames and formatting, then comment on each behaviour line once, with the symptom and the smallest fix.',
      ],
    },
    {
      tool: 'The branch, run in the browser',
      steps: [
        'The lesson only shows diff text, so do this on a real project: check out the branch, open the changed screen, then leave it. A log line in the timer callback that keeps printing after the screen closes is an interval with no cleanup.',
        'Add a message at the top or reorder the list, then watch the rows. With index keys, a row keeps the state of its old position and React DevTools shows the keys on the moved rows.',
        'Compare what you saw with the diff: the running app confirms the behaviour, and the comment names the line and the evidence instead of a guess.',
      ],
    },
  ],
  versions: {
    same: 'Reading a diff is the same in React 18 and 19: a unified diff is a text format, and the four behaviour questions (effect cleanup, state owner, key identity, dependency list) do not depend on a version API. React\'s Thinking in React page explains how to decide which component owns each piece of state, which is what the second question checks.',
    source: 'https://react.dev/learn/thinking-in-react',
  },
  review: [
    {
      snippet: `useEffect(() => {
  setInterval(refreshPresence, 5000);
}, []);`,
      question: 'This hunk is new in a pull request. Which review comment is the useful one?',
      choices: [
        'Add a cleanup that clears the interval: the effect starts a resource and returns nothing, so every mount adds a timer that runs after unmount',
        'No comment: an empty dependency list means the effect only runs once, so nothing can leak',
        'Rename setInterval to startPresenceTimer; a clearer name removes the leak',
      ],
      answer: 0,
      why: 'The effect starts an interval and returns no cleanup, so the timer is never cleared. One finding at that line asks for the cleanup and names the leak: the timer keeps running after unmount; a name and an empty deps list change nothing.',
    },
    {
      snippet: `-      {messages.map((message) => (
-        <MessageRow key={message.id} message={message} />
+      {messages.map((message, index) => (
+        <ChatRow key={index} message={message} />`,
      question: 'The rename is fine. Which line is the behaviour change to comment on?',
      choices: [
        'key={index}: after an insert at the top or a reorder, each row keeps the state of its old position instead of its message',
        'ChatRow: a renamed component remounts on every render, so the rows lose their state',
        'messages.map: map always needs the array index as the second argument, or the rows are not keyed',
      ],
      answer: 0,
      why: 'The rename from MessageRow to ChatRow is only a name; React matches rows by key and component type, and a renamed function is still the same type from one render to the next. The key change is the behaviour change: index keys tie a row to its position, so a moved message can show another message\'s state, focus or open editor.',
    },
  ],
  learnMore: `I am learning React (reading level). Explain how to read a React diff or pull request by behaviour. I understand function components, props, state, effects, cleanup, keys and dependency arrays.
1. Explain it in plain language first, then technically.
2. Show a good diff and 2 diffs that look like renames or refactors but change behaviour, and what goes wrong in each.
3. Show how I would confirm the change by running the branch and watching it in the browser.
4. Note anything that differs between React 18 and 19.
5. Give me a short diff to review with a hidden behaviour change, and wait for my answer.`,
  concepts: ['ownership', 'identity', 'effects-sync'],
  pitfalls: [],
  // The two steps that matter when a rename hides a behaviour change.
  troubleshooting: {
    order:
      'Order: read the hunk in file order, then the order of events the change introduces - render, commit, effect run, cleanup. In the Bad diff the interval is started on mount and no cleanup follows, so the order has no stop step; in the Good diff the cleanup runs before the next subscription and on unmount.',
    prevent:
      'Prevent: comment on the line, not the file, one finding per comment; ask for the cleanup, the owner or the key that the behaviour needs; and add a test or a check in the browser that fails without it. Review the behaviour lines of a rename separately from the rename itself, so a name change cannot cover a changed effect or key.',
  },
};
