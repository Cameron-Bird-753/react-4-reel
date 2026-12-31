// Lesson r05: Reviewing AI-generated React code (docs/architecture/
// curriculum.md, Reading & Reviewing track; docs/architecture/
// lessons-m8-spec.md section r05). The demos live beside this file; the lesson
// text follows docs/architecture/lesson-spec.md sections 2, 5, 6, 10 and 11.
// The skill is reviewing code a tool wrote: read it like any component, then
// walk a checklist built from the Field Guide categories so the questions that
// catch plausible bugs are asked every time.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { r05Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A recipe arrives in tidy handwriting: measured ingredients, clear steps, a
        confident note at the bottom. It looks finished. But it can still forget the salt,
        use a cup where it meant a spoon, or tell you to take the pan off the heat too
        late. You find that out by cooking it, or by checking each step against what you
        know.
      </p>
      <p>
        Code written by an AI tool looks like that recipe. The names are sensible, the
        comments are helpful and the formatting is neat. None of that proves the code is
        right. A component can look finished and still forget to stop a request, show an old
        answer or hide a failed one, use a list position as a name, put a click on something
        that is not a button, or believe data has a shape it does not have.
      </p>
      <p>
        So reviewing generated code means reading it the way you read any component, then
        asking the same questions every time. This lesson uses a checklist built from the
        Field Guide categories: who owns what, what each effect starts and stops, what can
        arrive out of order, what names a list row, what the keyboard can reach, where the
        types stop being checked, and whether outside data becomes HTML, a link or a
        secret.
      </p>
      <p>
        The Good demo applies the checklist to a clean SearchPanel; every row ticks and
        gives its reason. The Bad demo shows a SearchPanel that looks just as finished but
        hides five bugs. Click &quot;Run review&quot; and the checklist shows the five
        findings; each one links to the Field Guide entry that explains how to confirm and
        fix it.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        A <Term id="code-review">code review</Term> is reading code for the questions the
        compiler cannot answer. With <Term id="generated-code">generated code</Term> the
        starting assumption changes: the code was produced to be plausible, so names,
        comments and formatting are evidence of nothing. Read it in the order of lesson
        r02 (props, state, derived values, effects, handlers, JSX), then use a{' '}
        <Term id="checklist">checklist</Term> so the categories that catch real bugs are
        not skipped.
      </p>
      <p>
        This lesson builds that checklist from the Field Guide categories: state and
        ownership, effects and cleanup, async and data, lists and keys, accessibility,
        TypeScript and security. Each category turns into one question. Ownership asks who
        holds the value and who may change it. Effects asks what the effect starts and
        where the cleanup is. Async asks whether an older response can overwrite a newer
        one. Keys asks what identifies a list row after a filter or a sort. Accessibility
        asks whether the keyboard can reach and operate every control. TypeScript asks
        whether the code checks the data or only asserts it with <code>as</code>. Security
        asks whether outside data becomes HTML, a URL or a secret.
      </p>
      <p>
        The review is only as good as the evidence behind each answer. &quot;Looks
        fine&quot; is not a category answer; &quot;the cleanup aborts the request and sets
        the ignore flag&quot; is. The Bad demo gives the same confident-looking component
        five answers the reviewer must not accept: an effect with no cleanup, old and
        failed answers that nothing handles, <code>key={'{index}'}</code> on the result rows, a <code>div</code> used as the
        add button, and <code>data as Product[]</code> on an untyped response. Each
        finding names its category and links the Field Guide entry for that bug.
      </p>
      <h3>Checklist: questions to ask of generated code</h3>
      <ul>
        <li>
          <strong>Ownership:</strong> who owns each value and each resource, and does the
          component write only what it owns?
        </li>
        <li>
          <strong>Effects and cleanup:</strong> what does each effect start, and what
          stops it when the inputs change or the component unmounts?
        </li>
        <li>
          <strong>Async order:</strong> can a slow answer for an earlier query replace the
          results for the current one?
        </li>
        <li>
          <strong>Keys:</strong> does every list row have a stable, unique key, or is the
          array index standing in for identity?
        </li>
        <li>
          <strong>Accessibility:</strong> can every control be reached with Tab and
          operated with Enter or Space, with a role that says what it is?
        </li>
        <li>
          <strong>Types:</strong> does the code check the data at the border, or does an{' '}
          <code>as</code>, <code>any</code> or <code>!</code> tell the checker to stop
          asking?
        </li>
        <li>
          <strong>Security:</strong> does outside data become HTML, a link address or a
          value in the bundle?
        </li>
      </ul>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: plausible but wrong</h3>
      <p>
        Select &quot;Bad: plausible but wrong&quot;. The viewer shows a generated
        SearchPanel with sensible names and helpful comments. Click &quot;Run
        review&quot; and the checklist marks five of its seven categories as findings;
        the Findings list names all five and each links its Field Guide entry. The
        remaining categories pass, which is what makes the Bad component plausible: most
        of it really is fine.
      </p>
      <h4>Finding 1: the effect never stops its request</h4>
      <p>
        The search effect calls <code>fetch</code> and returns nothing. When the query
        changes or the panel unmounts, the request keeps running and its{' '}
        <code>setResults</code> can still write an old answer. The SearchPanel is text
        that does not run, so the panels show nothing of this: the evidence is the missing{' '}
        <code>return</code> in the effect. The fix is the Good variant&apos;s cleanup:{' '}
        <code>ignore</code> plus <code>AbortController.abort()</code>.
      </p>
      <h4>Finding 2: old, failed and cleared searches</h4>
      <p>
        Type &quot;l&quot; and then &quot;la&quot;: if the answer for &quot;l&quot; arrives
        last, it replaces the results for &quot;la&quot;. The code also never checks{' '}
        <code>response.ok</code> and has no <code>.catch</code>, so an error answer goes
        into <code>results</code> (an error object there makes <code>results.map</code>{' '}
        throw and the panel disappears) and a failed request shows no message. Clearing the box
        returns early, so the old results stay listed. The fix is what the Good variant
        does: ignore outdated answers, empty the list for an empty query and show an error
        state.
      </p>
      <h4>Finding 3: the rows use index keys</h4>
      <p>
        The results are rendered with <code>key={'{index}'}</code>. Index keys identify a
        row by its position, so after a new query changes the order the DOM row stays at
        the same position while the product under it changes. Anything the row keeps
        &mdash; focus, an input, a selection &mdash; can follow the position instead of
        the product. The fix is <code>key={'{product.id}'}</code>, as the Good variant
        uses.
      </p>
      <h4>Finding 4: Add to cart is a div</h4>
      <p>
        The add control is a <code>div</code> with <code>onClick</code>. A mouse can click
        it, but it has no button role, no tab stop and no Enter or Space handling, so a
        keyboard user cannot add a product. The fix is a real{' '}
        <code>&lt;button type=&quot;button&quot;&gt;</code>, which the browser makes
        focusable and operable for free.
      </p>
      <h4>Finding 5: the API data is asserted</h4>
      <p>
        The response goes through <code>response.json()</code>, whose value is untyped,
        and then <code>data as Product[]</code> tells the checker to treat it as a product
        list. Nothing checked the shape at runtime, so a missing field becomes{' '}
        <code>undefined</code> and the component shows nonsense or throws. The fix is a
        check at the data border (a type guard or a validator) before the value becomes a{' '}
        <code>Product[]</code>.
      </p>
      <p>
        The Good variant answers the same seven questions with evidence instead of
        confidence: it owns the query and results, aborts and ignores the request, keys by
        product id, uses a real button, and relies on the <code>searchProducts</code>{' '}
        helper (not shown) to check <code>response.ok</code> and the shape of the data,
        which a real review would open and confirm. The lesson is not that generated code is bad; it is that a review needs
        questions, not impressions.
      </p>
    </div>
  );
}

export const r05Lesson: Lesson = {
  id: 'r05',
  track: 'reading',
  lab: 'shop',
  title: 'Reviewing AI-generated React code',
  plainGoal:
    'Review a generated React component with a checklist built from the Field Guide categories, so plausible code cannot hide a missing cleanup, an unhandled old or failed answer, index keys, a div button or a type assertion.',
  variants: r05Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'The review checklist',
      steps: [
        'Read the generated component once in the r02 order, then take the checklist one category at a time instead of reading the comments first.',
        'For each category, write the evidence for the answer: the line that owns the value, the cleanup that stops the effect, the key on the row, the role of the control, the check at the data border.',
        'Accept an item only when the evidence is a line of code. A name or a comment that says the code handles it is not evidence; the Bad demo is written to look exactly that convincing.',
      ],
    },
    {
      tool: 'Run the component in a project of your own',
      steps: [
        'The SearchPanel in this lesson is text, so the panels here show only the review page. To watch the bugs, put the component in a running project whose search answers slowly.',
        'Type quickly and watch the Network panel: the earlier requests still finish. If one finishes last, the list shows results for text that is no longer in the box.',
        'Put a console.log in the effect cleanup you add and check that it runs before each new search. Then write each finding with its category, the evidence and the Field Guide entry.',
      ],
    },
  ],
  versions: {
    same: 'Reviewing generated code is the same in React 18 and 19: an effect without a cleanup still keeps its request alive, index keys still identify a row by position, a div with onClick still has no button role or keyboard behaviour, and an as assertion still overrules the checker without a runtime check. The checklist comes from the project\'s Field Guide, not from a version API, so nothing in the review changes when the app moves between 18 and 19. react.dev\'s "Thinking in React" gives the same component and data-ownership advice for both versions.',
    source: 'https://react.dev/learn/thinking-in-react',
  },
  review: [
    {
      snippet: `useEffect(() => {
  fetch('/api/products?query=' + query)
    .then((response) => response.json())
    .then((data) => setResults(data as Product[]));
}, [query]);`,
      question:
        'Which choice names two checklist categories that find bugs in this effect, with the right evidence?',
      choices: [
        'Effects and cleanup (the effect returns no cleanup, so a late response can still write state) and types (as Product[] asserts a shape the runtime never checked)',
        'Keys and accessibility (the results need index keys and a button)',
        'Ownership and security (the query and the response are both secrets)',
      ],
      answer: 0,
      why: 'The effect starts a request and returns nothing, so it cannot stop the old request when the query changes or the component unmounts. The response is untyped and the as cast only tells the checker to believe it; a type guard at the data border is the fix, plus the cleanup the Good variant shows.',
    },
    {
      snippet: `{results.map((product, index) => (
  <li key={index}>
    <span>{product.name}</span>
    <div onClick={() => onAdd(product)}>Add to cart</div>
  </li>
))}`,
      question:
        'Which two checklist categories find the problems in this list?',
      choices: [
        'Keys and accessibility: key={index} identifies a row by position, and a div with onClick has no button role, no tab stop and no Enter or Space handling',
        'Effects and cleanup: the list needs an effect that sorts the results',
        'Types and security: product.name must be asserted and escaped with HTML',
      ],
      answer: 0,
      why: 'An index key stays with the position, so a reordered list can keep a row and its state under the wrong product; key={product.id} fixes that. A div with onClick is not a button, so only a mouse can use it; a real button gives the role, the tab stop and the keyboard activation.',
    },
  ],
  learnMore: `I am learning React (reading level). Explain how to review AI-generated React code with a checklist built from the Field Guide categories: ownership, effects and cleanup, async order, keys, accessibility, types and security. I understand function components, props, state, effects and JSX.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['ownership', 'effects-sync', 'async-order', 'semantic-dom'],
  pitfalls: [
    'late-update-after-unmount',
    'old-results-appear',
    'typed-text-jumps-row',
    'cant-reach-with-tab',
    'ts-happy-app-crashes',
  ],
  // All seven steps, phrased as the questions the reader should ask while
  // reviewing generated code.
  troubleshooting: {
    describe:
      'What was the component meant to do, and what did you expect to see? Write the expected behaviour and the actual behaviour, with the exact query or step that shows it, before judging the code.',
    locate:
      'Which component, effect or list is responsible for what you see? Name the function or JSX block, and point at the line rather than at the file.',
    owner:
      'Who owns each value and each resource the component reads? Where is the state, who can change it, and which cleanup stops the request, timer or listener?',
    inspect:
      'Which props, state values and hook values does the code read, and what does each one hold at the moment of the bug? Read the values at their owner, not only at the line that looks wrong.',
    order:
      'What runs in which order: render, commit, effect, cleanup, response? An effect with no cleanup, an old response arriving after a new one, or a row reused by position shows up in this order.',
    hypothesis:
      'What is the smallest change that would fix one finding, and how would you check it? Change one thing, reproduce the same query or unmount, and compare the result with the expected behaviour.',
    prevent:
      'Which test, lint rule, StrictMode run or type would have caught this finding next time? Add the test that shows the old response is ignored, the key that follows the row, the button role, or the type guard at the data border.',
  },
};
