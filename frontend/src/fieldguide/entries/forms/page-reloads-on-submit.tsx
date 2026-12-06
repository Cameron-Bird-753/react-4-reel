// Field Guide entry: the page reloads when a form is submitted (lessons b13
// and a07, docs/architecture/lesson-spec.md section 11 and the seed line "Page
// reloads on submit"). No demo: the section lists the entry without one; the
// React 19 form action alternative is noted in the versions block.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'page-reloads-on-submit',
  symptom:
    'Submitting a form reloads the page: the form clears, local state is lost and the Network panel shows a fresh document request, because the browser performed its own form submission instead of the handler.',
  plainSymptom: 'Page reloads on submit',
  category: 'forms',
  causes: [
    {
      cause:
        'The submit handler does its work but never calls event.preventDefault(), so after the handler returns the browser runs the form’s default action and navigates to the form target. In React 18 style the handler needs preventDefault; in React 19 a form action function is the other supported way to keep the work on the page.',
      howToConfirm: [
        {
          tool: 'Network panel and the page',
          steps: [
            'Submit the form and watch the Network panel: a new document request appears and the page’s state resets.',
            'Check the Console or a counter that increments on mount: the page reloaded, so the component mounted again.',
            'Read the submit handler: preventDefault is missing, or the form uses action="..." with a URL instead of a function.',
          ],
        },
        {
          tool: 'Sources and the Elements panel',
          steps: [
            'Set a breakpoint in the submit handler and submit: the handler runs, then the navigation starts when it returns.',
            'In the Elements panel, read the form’s action and method attributes; without a handler-managed submit the browser sends the fields as a new page request.',
          ],
        },
      ],
      fix: 'Call event.preventDefault() at the top of the onSubmit handler before updating state or sending a request. In React 19 the same page can pass a function to the form action prop instead: the function receives the FormData and React handles the submission without a reload. A plain <button> inside the form also submits it, so give unrelated buttons type="button".',
    },
  ],
  versions: {
    same: 'A form submit is a browser event in React 18 and 19: without preventDefault the browser navigates and the page reloads, and the fields are still read as strings.',
    changed: {
      r18: `function handleSubmit(event) {
  event.preventDefault();
  save(event.currentTarget);
}

<form onSubmit={handleSubmit}>...</form>`,
      r19: `async function save(formData) {
  const name = formData.get('name');
  // ...
}

<form action={save}>...</form>`,
      note: 'React 19 form actions pass a FormData to the function and handle the submission, so no reload happens. Lesson a07 covers form actions; React 18 needs onSubmit plus event.preventDefault().',
    },
    newIn19: true,
    source: 'https://react.dev/reference/react-dom/components/form',
  },
  concepts: ['data-flow'],
  lessons: ['b13', 'a07'],
  learnMore: `I am learning React (beginner level). Explain why a form reloads the page when I submit it. I understand components, state, event handlers and forms.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (no preventDefault, and a URL action instead of a function), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
