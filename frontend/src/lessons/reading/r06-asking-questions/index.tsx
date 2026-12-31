// Lesson r06: Asking good questions (docs/architecture/curriculum.md, Reading &
// Reviewing track; docs/architecture/lessons-m8-spec.md section r06). The demos
// live beside this file; the lesson text follows docs/architecture/
// lesson-spec.md sections 2, 5, 6, 10 and 11. The skill is turning the seven
// troubleshooting steps into one question that an AI agent or a colleague can
// act on instead of asking back.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { r06Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        You take a car to a mechanic and say: &quot;It makes a noise.&quot; The mechanic
        has to ask: what kind of noise, when does it happen, which corner, does it change
        with speed, and what have you already tried? Every answer is a question you could
        have answered before you arrived. The same is true for a bug on a screen.
      </p>
      <p>
        A helper, whether a person or an AI agent, can only work with what the question
        contains. &quot;It doesn&apos;t work, fix it&quot; says nothing about what you
        expected, what you saw, where it happened or what you already checked. So the
        helper asks all of that back, one message at a time, before any work can start.
      </p>
      <p>
        There is a ready-made shape for the answer, taken from the troubleshooting steps you
        already use to find a bug. Write down what should happen and what does happen, the steps that show it,
        the component, the thing that owns the value, the values you saw, the order events
        ran in, and what you tried. Put those seven answers in one message and the helper
        can begin at the evidence instead of at the beginning.
      </p>
      <p>
        The Good demo is a form with seven fields taken from those steps. Fill what you know and it builds
        one question you can copy. The Bad demo shows what a vague question gets back: a
        fixed, unhelpful answer and the list of questions a helper would have to ask.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        Asking well is the last part of the troubleshooting method: after{' '}
        <Term id="expected-actual">expected vs actual</Term> and the{' '}
        <Term id="reproduction-steps">steps to reproduce</Term>, the answer to each step is
        the next sentence of the question. A good question is evidence, not a story. It
        says what was expected, what was seen, where the value lives, which values were
        read, what ran in which order, and which single change was already tested. From
        that, a helper can pick a hypothesis instead of guessing.
      </p>
      <p>
        The seven steps map to seven sentences. Describe: expected vs actual and the steps
        that show the difference. Locate: the component that renders the wrong thing.
        Find the owner: the component that calls <code>useState</code> for the value, and
        who may change it. Inspect: the props, state and hook values at the owner, before
        and after the action. Order of events: what ran when &mdash; render, commit, effect
        run, cleanup, response. One hypothesis: the smallest change tried, and what
        happened. Prevent: the test, lint rule, StrictMode run or type that would catch it
        next time.
      </p>
      <p>
        The Good form and the checklist below use seven fields for the first six of those
        steps: Describe is split into expected vs actual and steps to reproduce. Prevent is
        left out, because you can usually fill it only once the cause is known.
      </p>
      <p>
        A <Term id="minimal-example">minimal example</Term> is the setting for those
        sentences: the smallest set of components, data and actions that still shows the
        bug, so unrelated code does not hide the cause. The lesson r05 checklist helps here
        too: when you name the component, the owner and the effect order, you are reading
        the code with the same categories the review uses.
      </p>
      <h3>Checklist: seven fields as questions</h3>
      <ul>
        <li>
          <strong>Expected vs actual:</strong> what should the screen show, and what does
          it show instead?
        </li>
        <li>
          <strong>Steps to reproduce:</strong> what exact clicks and typing show the
          problem, and from which starting state?
        </li>
        <li>
          <strong>Component:</strong> which component renders the wrong thing?
        </li>
        <li>
          <strong>Owner:</strong> which component owns the value, and who may change it?
        </li>
        <li>
          <strong>Values:</strong> what are the props, state and hook values at the owner
          before and after the action?
        </li>
        <li>
          <strong>Order of events:</strong> what ran in which order &mdash; renders,
          effects, cleanups, responses?
        </li>
        <li>
          <strong>What you tried:</strong> which single change did you test, and what
          happened when you tested it?
        </li>
      </ul>
      <p>
        The lesson page&apos;s troubleshooting card shows a worked example: notes for all
        seven steps of the method and the &quot;Ask an AI agent&quot; box built from them.
        The card is read-only; to write a question of your own, use the Good form.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: a vague question</h3>
      <p>
        Select &quot;Bad: vague question&quot;. The demo shows the question &quot;It
        doesn&apos;t work, fix it.&quot; and, after &quot;Send the vague question&quot;, the
        answer such a question tends to get: a fixed suggestion to refresh or rebuild.
        Beside it is the list of seven questions a helper has to ask back. Nothing in the
        original question answers any of them, so the helper cannot start at the cause.
      </p>
      <p>
        The reason is not rudeness and not a bad helper. A question without an expected
        result has no difference to explain; without reproduction steps it has no moment to
        reproduce; without the component, owner, values and order it has no evidence to
        test a hypothesis against. The generic answer is generic because the question gives
        nothing to narrow down.
      </p>
      <p>
        The Good variant asks for the same seven facts in the same order. Its built question
        contains the expected and actual result, the exact steps, the component, the owner,
        the values, the order of events and what was tried, so the helper can go straight
        to the cause. The lesson is not that a short message is bad; it is that the missing
        evidence is the questions a helper has to ask back.
      </p>
    </div>
  );
}

export const r06Lesson: Lesson = {
  id: 'r06',
  track: 'reading',
  lab: 'clock',
  title: 'Asking good questions',
  plainGoal:
    'Turn the seven troubleshooting steps into one question for an AI agent or a colleague, so a helper can start at the evidence instead of asking every step back.',
  variants: r06Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: "The troubleshooting card's \"Ask an AI agent\" box",
      steps: [
        'Read the troubleshooting card on this page: it has an example note for each of the seven steps, in order. You cannot type into it.',
        'Read the question the box builds from those notes and see how each sentence gives the helper one piece of evidence.',
        'For your own bug, fill the Good form instead. An empty field is left out of the built question, and it is usually something the helper will ask back.',
      ],
    },
  ],
  versions: {
    same: 'Asking a good question is the same in React 18 and 19: the seven steps, the values to report and the tools that show them do not depend on a version API. React DevTools reads the component tree, the hooks and the owner chain for both versions, so the question names the same component, owner and values whichever version is installed. react.dev\'s React Developer Tools page describes the panel used to read them.',
    source: 'https://react.dev/learn/react-developer-tools',
  },
  review: [
    {
      snippet: `const question = 'The total is wrong. Fix it.';`,
      question:
        'Which troubleshooting steps are missing from this question, and what would a helper have to ask back first?',
      choices: [
        'Expected vs actual and steps to reproduce: the question names no expected total, no actual total and no action that shows the difference, so the helper has to ask both before checking anything',
        'None: a wrong total always means the state is broken, so the helper can fix it from the message',
        'Only the component name: the total is a value, so the owner and the order of events never matter',
      ],
      answer: 0,
      why: 'The question states neither the expected result nor the actual one, and it gives no action that shows the problem, so there is nothing to reproduce or compare. Before the owner, values or order can help, the helper must ask what should happen and what does happen, and which steps show it.',
    },
    {
      snippet: `const question = 'When I click remove, it breaks. It is probably the effect.';`,
      question:
        'What is the smallest set of missing facts to add so the helper does not have to ask back?',
      choices: [
        'The expected and actual result, the exact steps, the component and owner, the values at the owner, and the order of events, because "breaks" and "probably" are guesses rather than evidence',
        'The React version only, because the cause is always a version difference',
        'Nothing: naming the effect is enough, since effects are the only thing that can break on a click',
      ],
      answer: 0,
      why: 'The question names an action and a suspicion but no evidence: no expected or actual result, no exact steps, no component or owner, no values and no order. Without them the helper still has to ask every step back, and "probably the effect" can send them to the wrong place before the values are known.',
    },
  ],
  learnMore: `I am learning React (reading level). Explain how to turn the seven troubleshooting steps into a question for an AI agent or a colleague. I understand function components, props, state, effects, the owner of a value and the order of events.
1. Explain it in plain language first, then technically.
2. Show a good question and 2 common vague versions, and what the helper has to ask back in each.
3. Show how I would find the component, owner and values with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short bug report to improve with a hidden missing step, and wait for my answer.`,
  concepts: ['ownership', 'effects-sync', 'async-order'],
  pitfalls: [],
  // All seven steps, phrased as the notes the learner writes into the question.
  troubleshooting: {
    describe:
      'Expected vs actual: say what the screen should show and what it shows instead, then the exact clicks and typing that show the difference. "It breaks" is not a description; "after Remove, the total shows 10.00 instead of 12.00" is.',
    locate:
      'Component: name the component that renders the wrong thing (for example CartSummary), not the file you happened to open. The React DevTools picker turns the element on screen into that component.',
    owner:
      'Owner: follow the value up to the component that calls useState for it (for example Cart), and say who may change it. A helper needs the owner, not only the line that displays the value.',
    inspect:
      'Values: write the props, state and hook values at the owner before and after the action, as the State panel or React DevTools shows them. Say which value is wrong, not only that the screen is wrong.',
    order:
      'Order of events: list what ran and when - render, commit, effect run, cleanup, response - as the Timeline shows. The order is often the evidence that picks one hypothesis over another.',
    hypothesis:
      'One hypothesis, smallest change: write what you tried, the one change you made and what happened. "I tried things" is not evidence; "I calculated the total during render and the total became correct" is.',
    prevent:
      'Prevent: add the test, lint rule, StrictMode run or type that would catch it next time, and mention it in the question so the helper can suggest the same guard.',
  },
};
