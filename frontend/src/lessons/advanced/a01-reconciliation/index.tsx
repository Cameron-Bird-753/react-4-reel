// Lesson a01: Reconciliation deep dive (docs/architecture/lessons-m15-spec.md
// section 0 and section a01, docs/architecture/lesson-spec.md sections 2, 5, 6,
// 10 and 11, docs/architecture/curriculum.md "Identity"). The demos live
// beside this file. The Good widget grid keeps each note because the card and
// its body keep their type and position, and the list is keyed; the Bad demos
// change the type at a position and shift the positions of an unkeyed list.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { a01Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Imagine a row of pigeonholes, each labelled with a widget&apos;s name
        and holding a sticky note you wrote. When the dashboard changes, React
        does not throw the row away and build a new one. It walks the new
        description of the page against the old one, hole by hole, and tries to
        keep what it finds. If the same kind of widget is still in the same
        hole, the widget stays and so does its note. If a different kind of
        widget now sits in that hole, React takes the old one out and puts a
        new, empty one there, so the note is gone.
      </p>
      <p>
        There is one more thing React uses to match things up: a name tag called
        a key. When you render a list, you can give each item a key. React then
        matches items by their name tag instead of by their place in the row, so
        moving an item keeps it (and its note) whole. If the items have no name
        tags, React can only go by the place: add something at the front of the
        row and every widget slides one place along, so each note now looks like
        it belongs to the neighbour.
      </p>
      <p>
        The Good demo shows the careful version: type a note in a widget, switch
        it between the chart and the table view, then move it up or down. The
        note stays with the same widget. The first Bad demo uses two different
        kinds of view, so switching the view is like replacing the widget: the
        note is empty. The second Bad demo adds a banner at the front of a row
        without name tags, so every note slides one widget along and the first
        note is lost.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        Every render produces a new element tree. <Term id="reconciliation">Reconciliation</Term>{' '}
        walks the new tree against the one from the previous render and decides,
        for each element, whether to keep the component instance, update its
        props, or unmount it and mount a new one. Two things decide that for a
        sibling without a key: the{' '}
        <Term id="element-type">element type</Term> (the function or tag the
        element describes) and its <Term id="position">position</Term> (the
        slot among its siblings in the parent element).
      </p>
      <p>
        The same element type at the same position is the same component
        instance: React re-renders it with the new props and keeps its hook
        state. A different element type at that position is a different
        component: React unmounts the old instance, discards its state and
        mounts the new one with its initial state. A <Term id="key">key</Term>{' '}
        supplies an identity that wins over position inside an array: siblings
        with keys are matched by key, so an item can move to another index and
        keep its instance and state. Unkeyed siblings are matched by position
        only, so adding an element in front of them shifts every later item to a
        new instance.
      </p>
      <p>
        The Good grid keeps everything stable. <code>WidgetCard</code> is one
        module-level component type, and the list gives each card{' '}
        <code>key={'{widget.id}'}</code>, so a reorder moves the instance with
        its note. <code>WidgetBody</code> is one component type for both views;
        switching the view changes only the <code>view</code> prop, so React
        updates the same instance and the note stays. In the Bad view-switch
        variant, <code>ChartView</code> and <code>TableView</code> are separate
        types that each own the note, so the type changes and the note resets. In
        the Bad banner variant the banner joins one unkeyed array, so every card
        after it takes the position of the card before it. React keeps the
        instances and changes their props; the notes move one widget along.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: type change resets</h3>
      <p>
        Select the Bad &quot;type change resets&quot; variant, type
        &quot;check the queue&quot; in Requests and click &quot;Show Requests as
        a table&quot;. The table view appears, but &quot;Note for Requests&quot;
        is empty and the line below it says &quot;No note yet.&quot;. The DOM
        panel shows the chart&apos;s nodes being removed and the table&apos;s
        nodes being added, not a text change in place, and React DevTools
        replaces the ChartView entry with a new TableView instance whose note
        hook is empty. The Timeline has <code>render TableView</code>, then{' '}
        <code>commit</code>, then <code>unmount ChartView</code>.
      </p>
      <p>
        Why: the card renders <code>{'<ChartView />'}</code> or{' '}
        <code>{'<TableView />'}</code> at the same position. The two are
        different element types, and the type is part of a component&apos;s
        identity, so React cannot reuse the old instance. It unmounts ChartView
        with the note in its state and mounts a fresh TableView with the initial
        empty note. One component type with a <code>view</code> prop, as in the
        Good variant, keeps the same instance.
      </p>

      <h3>Bad: conditional position shift</h3>
      <p>
        Select the Bad &quot;conditional position shift&quot; variant, type
        &quot;check the queue&quot; in Requests, type &quot;watch the
        faults&quot; in Queue and press &quot;Show banner&quot;. The banner
        appears at the top; Requests now shows &quot;watch the faults&quot; and
        Queue is empty, so each note has moved one widget along and the first
        note is gone. The DOM panel shows the first card&apos;s input node
        removed and new nodes added, while the other inputs are only changed;
        React DevTools shows that the Requests card is the instance that used to
        be Queue. The Timeline shows one unmount for the first card and no
        unmount for the middle cards. The console also prints React&apos;s
        &quot;unique key&quot; warning for the list.
      </p>
      <p>
        Why: the banner and the cards are elements of one array, and the cards
        are rendered into it without a key. Unkeyed siblings are matched by
        position, so inserting the banner at index 0 moves Requests to index 1,
        Queue to index 2 and Faults to index 3. React matches the card at index 1
        with the instance that was Queue (same type), and so on: the instances
        stay, their props change, and their notes stay with the instance rather
        than with the widget. Adding <code>key={'{widget.id}'}</code> to each
        card matches the cards by key instead, so React moves each instance with
        its data and the banner is just one more sibling.
      </p>
    </div>
  );
}

export const a01Lesson: Lesson = {
  id: 'a01',
  track: 'advanced',
  lab: 'dashboard',
  title: 'Reconciliation deep dive',
  plainGoal:
    'Keep each widget note while the view changes and the grid is reordered, then see the two ways React throws that state away: a different component type at the same position, and an unkeyed list whose positions shifted.',
  variants: a01Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'DOM panel: added and removed nodes vs changed nodes',
      steps: [
        'In the Good variant, type a note and click "Show Requests as a table": the chart block is removed (red), the table is added (green) and the button text changes (amber), with no removed or added node for the card\'s input.',
        'In the Bad "type change resets" variant do the same: the chart block\'s nodes are removed (red) and the table block\'s nodes are added (green), and the input is a new node.',
        'In the Bad "conditional position shift" variant press "Show banner": the first card\'s input is removed and new nodes are added, while the middle cards\' inputs are only changed (amber). That pattern is instances being reused under new props.',
      ],
    },
    {
      tool: 'React DevTools: a new component instance',
      steps: [
        'In the Bad "type change resets" variant, select the Requests card in Components, type a note, then switch the view: the ChartView entry is replaced by a new TableView instance and its note hook is empty.',
        'In the Good variant do the same: WidgetBody stays the same instance and its note hook still holds the text, because only the view prop changed.',
        'In the Bad "conditional position shift" variant, show the banner and select the first card: its instance is the one that used to be Queue, with Queue\'s hooks, now showing the Requests props.',
      ],
    },
    {
      tool: 'Timeline: mount and unmount lines',
      steps: [
        'In the Good variant switch a view: the Timeline shows render WidgetBody and a commit, with no unmount line for the body or the card.',
        'In the Bad "type change resets" variant switch a view: look for render TableView, then commit, then unmount ChartView (the unmount line is written after the commit).',
        'In the Bad "conditional position shift" variant show the banner: one unmount WidgetCard for the card that held the first note and a new render WidgetCard with a higher instance number for the card added at the end; the middle cards have no unmount line, which is why their notes moved.',
      ],
    },
  ],
  versions: {
    same: 'The reconciliation rules are the same in React 18 and 19: the same element type at the same position keeps the component instance and its state, a different type at that position unmounts the old instance and mounts a new one, and a key matches list items by identity so a move keeps the instance. Conditional rendering and key placement behave the same way in both versions.',
    source: 'https://react.dev/learn/preserving-and-resetting-state',
  },
  review: [
    {
      snippet: `function Panel({ mode }: { mode: 'chart' | 'table' }) {
  return mode === 'chart' ? <ChartPanel /> : <TablePanel />;
}

function ChartPanel() {
  const [note, setNote] = useState('');
  return <input value={note} onChange={(event) => setNote(event.target.value)} />;
}

function TablePanel() {
  const [note, setNote] = useState('');
  return <input value={note} onChange={(event) => setNote(event.target.value)} />;
}`,
      question:
        'The learner types a note, then switches the panel from the chart mode to the table mode. What happens to the note?',
      choices: [
        'It is empty, because the element type at that position changed and React mounted a new TablePanel',
        'It stays, because both panels are rendered by the same Panel component',
        'It stays, because a prop change never unmounts a child',
      ],
      answer: 0,
      why: 'ChartPanel and TablePanel are different element types at the same position, so React unmounts the old one, discards its note state and mounts the new one with an empty note. One component type with a prop would keep the instance.',
    },
    {
      snippet: `const cards = [
  ...(showBanner ? [<Banner />] : []),
  ...widgets.map((widget) => <WidgetCard widget={widget} />),
];

return <ul>{cards}</ul>;`,
      question:
        'The learner types a note in the first widget, then shows the banner. What happens?',
      choices: [
        'The notes move one widget along and the first note is lost, because the unkeyed cards are matched by position',
        'Only the banner is added at the top; every note stays with its widget',
        'The page throws a key error and the widget grid goes blank',
      ],
      answer: 0,
      why: 'Inserting the banner at index 0 shifts every unkeyed card by one position. React matches each card with the instance that used to sit at its position, so the notes move with the instances; key={widget.id} would let React move each instance with its own data instead.',
    },
  ],
  learnMore: `I am learning React (advanced level). Explain how React reconciles a new element tree and when it keeps or resets component state. I understand components, props, state, JSX, lists with keys and how a render produces an element tree.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a different component type at the same position, and an unkeyed list whose positions shift), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['identity'],
  pitfalls: ['reset-or-persist-wrong'],
  // The section names inspect and hypothesis; they are filled in for the
  // type-change bug.
  troubleshooting: {
    inspect:
      'In the Bad "type change resets" variant, type "check the queue" in Requests and select the card in React DevTools Components. The note hook lives in ChartView; after the switch the ChartView entry is gone and the new TableView instance has an empty note hook. In the Good variant the same WidgetBody instance still holds the note. The State tab keeps your text only under ChartView (unmounted); the new TableView holds an empty string.',
    hypothesis:
      'Hypothesis: the two views are different element types, so the type at that position changed and React threw the instance and its note away. Give both views the same component type and pass the view as a prop (or move the note above them), reproduce the switch and the note stays.',
  },
};
