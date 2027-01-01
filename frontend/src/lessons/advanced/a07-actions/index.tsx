// Lesson a07: Actions and forms in React 19 (docs/architecture/
// lessons-m16-spec.md section 0 and section a07, docs/architecture/
// lesson-spec.md sections 2, 5, 6, 10 and 11, docs/architecture/
// curriculum.md "Async has no guaranteed order" and the Actions line of the
// advanced track). The demos live beside this file. The Good settings form
// submits through a form action, reads the result with useActionState, asks
// useFormStatus for the pending state and shows an optimistic name with
// useOptimistic until the server accepts or rejects it. The first Bad demo
// writes the name before the server answers and never rolls it back; the
// second Bad demo has no pending state, so two clicks send two requests.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { a07Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Picture the settings page of a dashboard. You change a widget&apos;s
        name and press Save. The request takes a moment, and while it travels
        the page could freeze, clear the form or leave you wondering whether the
        click worked. So the page shows the new name straight away, as if the
        save had already happened, and marks the save as still running. That is
        a guess shown on purpose: the name is what you will see if the save
        succeeds.
      </p>
      <p>
        Then the answer comes back. If the save worked, the guess becomes the
        truth. If the server rejected it &mdash; the name is taken, the record
        was changed elsewhere &mdash; the guess has to be taken back and the old
        name shown again, together with the reason. Taking the guess back is the
        rollback. A form that forgets the rollback keeps a name that was never
        saved, and the screen quietly tells you something false.
      </p>
      <p>
        The demo has a second safety measure: while a save is running, the
        button that started it is disabled. Without that, pressing Save twice
        quickly sends the same change twice. The Good demo shows both
        behaviours: an optimistic name that is taken back on failure, and a
        button that waits. The first Bad demo skips the rollback; the second
        Bad demo skips the waiting button.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        React 19 lets a form take a function as its{' '}
        <Term id="action">action</Term>: <code>{'<form action={save}>'}</code>.
        On submit React calls <code>save</code> with the{' '}
        <Term id="form-data">FormData</Term> of the form and keeps the browser
        from navigating, so the fields arrive as a <code>FormData</code> instead
        of a submit event. The function may be async. <Term id="use-action-state">useActionState</Term>{' '}
        wraps such an action: it returns the current result, a form action to
        pass to the form, and a pending flag. The action receives the previous
        result and the FormData and returns the next result, which is how the
        Good demo shows the saved name or the server error after the request
        settles.
      </p>
      <p>
        <Term id="use-form-status">useFormStatus</Term> reads the pending state
        of the closest <code>&lt;form&gt;</code> above it. It is a React DOM
        hook, so the component that calls it must render inside the form; the
        Good demo puts it in a small <code>SubmitButton</code> child. While the
        action runs, <code>pending</code> is true: the button is disabled and
        its label changes to &quot;Saving...&quot;. That flag is about the form
        submission itself, so it stays true until the action returns, even if
        the request inside it takes a while.
      </p>
      <p>
        <Term id="use-optimistic">useOptimistic</Term> keeps a temporary value
        next to a committed one. The component passes the committed value, and
        the setter writes a temporary value that the UI shows while an action is
        pending. When the action settles, React discards the temporary value and
        renders the committed one again, unless the action returned a new
        committed value. The Good demo calls the setter with the typed name at
        the start of the action; a rejected save returns the previous name, so
        the temporary name disappears and the screen shows the saved one. The
        rollback is the discarded temporary value, not extra code that restores
        a state by hand.
      </p>
      <p>
        The two Bad demos remove one piece each. The hand-made optimistic update
        in the first Bad demo writes the typed name into ordinary state and, in
        the catch block, only records that the save failed; nothing puts the old
        name back. The second Bad demo has no pending state at all: its handler
        starts a request on every submit, so two clicks before the first answer
        arrives start two saves. A disabled button (from{' '}
        <code>useFormStatus</code>, or any pending flag the code tracks itself)
        is what prevents the duplicate.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: a name that never rolls back</h3>
      <p>
        Select the Bad &quot;a name that never rolls back&quot; variant, switch
        on &quot;Server rejects the save&quot; and save a new name. The name
        changes immediately, the request fails, the error line appears &mdash;
        and the name stays wrong. The demo line still reads the new name even
        though the server refused it. In React DevTools the name state shows the
        new value at the same time as the failed request; nothing in the state
        holds the last saved name.
      </p>
      <p>
        Why: the handler treats the optimistic write as the final state. The
        <code>catch</code> block records the failure but has no saved name to
        restore, so the UI keeps the guess. The fix is to keep the committed
        name separate from the displayed one and put it back on failure, or to
        let <code>useOptimistic</code> discard the temporary value when the
        action settles.
      </p>

      <h3>Bad: two saves from one click</h3>
      <p>
        Select the Bad &quot;two saves from one click&quot; variant and click
        &quot;Save name&quot; twice quickly. The counter shows two requests
        while the first save is still running, and the State &amp; leaks tab
        lists two pending requests for the same save. (The requests are
        simulated, so the browser&apos;s Network panel stays empty.) Nothing on the form looks different between the clicks:
        the button stays enabled and its label never changes.
      </p>
      <p>
        Why: the handler starts work on every submit and nothing records that a
        save is already pending. The second click is a second event, so it runs
        the handler again. A pending flag on the submit button &mdash; from
        <code>useFormStatus</code> inside the form, or from a state the handler
        sets before the request and clears after it &mdash; disables the button
        for the duration of the save and makes the duplicate impossible.
      </p>
    </div>
  );
}

export const a07Lesson: Lesson = {
  id: 'a07',
  track: 'advanced',
  lab: 'dashboard',
  title: 'Actions and forms in React 19',
  plainGoal:
    'Save a settings form through a React 19 form action and watch an optimistic name roll back when the server rejects it, then see what happens without a rollback and without a pending state.',
  variants: a07Variants,
  controls: ['mount', 'strict', 'slowNetwork'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'State & leaks tab (requests)',
      steps: [
        'Open the State & leaks tab and submit the Good form with "Server rejects the save" on: one request is listed under Alive resources until the answer arrives, then the name on screen goes back to the saved one. The requests are simulated, so the browser Network panel does not show them.',
        'Switch to the Bad "two saves from one click" variant and click Save twice quickly: two requests for the same save are listed while the first one is still pending. The Slow network slider gives you more time.',
        'Compare the requests with the page: the Good form sends one request per save because its button is disabled while pending, while the Bad form sends a request per click.',
      ],
    },
    {
      tool: 'Timeline',
      steps: [
        'Submit the Good form and read the Timeline in order: the request starts first, then a commit shows the pending flag and the optimistic name, and after the request stops a later commit swaps in the saved name or the error.',
        'In the Bad "a name that never rolls back" variant the failure commit only adds the error line; no commit restores the saved name.',
        'In the Bad "two saves from one click" variant look for two "start request" lines from two submits, and one setState of the name per answer.',
      ],
    },
    {
      tool: 'React DevTools (hooks)',
      steps: [
        'Open React DevTools > Components and select the settings form, then read its hooks: the action state holds the result, the optimistic hook holds the temporary name, and the form status hook belongs to the submit button.',
        'In the Good form the optimistic value appears while the request is pending and is gone after the rejection; the committed name in the action state is unchanged.',
        'In the Bad "a name that never rolls back" variant the name state itself holds the new value after the failure, so there is no separate committed value to restore.',
      ],
    },
  ],
  versions: {
    same: 'Both versions read text fields as strings; the component still owns the pending, error and rollback behaviour, and a failed request still needs an explicit path that leaves the last saved value on screen.',
    changed: {
      r18: 'The form uses onSubmit plus event.preventDefault(); the component keeps its own pending, error and previous-value state, and an optimistic update has to restore the previous value in its catch block by hand.',
      r19: 'The form takes an async function as its action prop: React passes the FormData, useActionState wraps the action with its result and error, useFormStatus reads the pending state inside the form, and useOptimistic drops the temporary value when the action settles without a new committed value.',
      note: 'In React 19 the rollback still depends on the action returning the previous name when the request fails; useOptimistic discards the temporary value, but the committed value is whatever the action returns. A hand-written optimistic update behaves the same way in both versions: without a restore in the catch block, the wrong value stays.',
    },
    newIn19: true,
    source: [
      'https://react.dev/reference/react/useActionState',
      'https://react.dev/reference/react/useOptimistic',
    ],
  },
  review: [
    {
      snippet: `async function save(formData: FormData) {
  const next = String(formData.get('name'));
  setName(next);              // show it at once
  try {
    await fakeApi('/settings', { name: next });
  } catch {
    setError('The save failed.');
  }
}`,
      question:
        'After a failed save the error appears, but the form still shows the name that was never saved. What is the missing step?',
      choices: [
        'Restore the last saved name in the catch block, or keep the committed name separate and let useOptimistic discard the temporary one',
        'Move setName into a useEffect so the name updates after the render',
        'Add a second await after setError so the error renders first',
      ],
      answer: 0,
      why: 'The optimistic write became the only copy of the name. When the request fails, something has to put the last saved name back: either the catch block restores it, or useOptimistic is given the committed name so the temporary value is dropped when the action settles.',
    },
    {
      snippet: `<form onSubmit={handleSubmit}>
  <input name="name" />
  <button type="submit">Save</button>
</form>

async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
  event.preventDefault();
  await fakeApi('/settings', { name: readName(event) });
}`,
      question:
        'Two fast clicks send two saves, and the second one arrives while the first is still running. Which change addresses the cause?',
      choices: [
        'Track a pending flag and disable the submit button while the save runs',
        'Remove event.preventDefault so the browser serialises the submits',
        'Call fakeApi twice and ignore the first answer',
      ],
      answer: 0,
      why: 'The form has no record that a save is already in flight, so each click starts another one. A pending flag that disables the submit button (useFormStatus does this inside a form action) closes the window between the two clicks.',
    },
  ],
  learnMore: `I am learning React (advanced level). Explain React 19 Actions and forms: a form action, useActionState, useFormStatus and useOptimistic. I understand components, props, state, controlled inputs, promises and the commit phase.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (an optimistic update with no rollback, and a form with no pending state), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['async-order'],
  pitfalls: ['optimistic-not-rolled-back', 'page-reloads-on-submit'],
  // Section a07 names order and prevent; they are filled in for the two Bad
  // variants.
  troubleshooting: {
    order:
      'Read the requests first (the State & leaks tab and the Timeline here, the Network panel in an app with real requests): one failed save with a wrong name on screen points at a missing rollback, while two requests from two clicks point at a missing pending state. Then read the Timeline in order: in the Good demo the optimistic name commits, the action is pending, and a later commit swaps in the saved name or the error; in the no-rollback Bad demo the failure commit only adds the error; in the double-submit Bad demo two submits start two requests and each answer sets state again. Finally read the hooks in React DevTools: a finished request whose name state still holds the rejected value has no committed value to fall back to.',
    prevent:
      'Keep the committed value in the action result and the temporary value in useOptimistic, so a rejected action returns the previous name and React discards the temporary one; put the submit button in a child of the form and disable it with useFormStatus while pending (or track a pending flag yourself). Add a test for a rejected save that checks the old name returns, and a test that two fast submits still send one request.',
  },
};
