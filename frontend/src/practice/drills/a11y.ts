// Accessibility drills: docs/architecture/practice-spec.md section 2. Each
// drill trains the Field Guide entry named by `entryId`.
import type { Drill } from '../types';

const drills: Drill[] = [
  {
    id: 'a11y-input-label',
    entryId: 'input-without-label',
    snippet: `function SearchBox() {
  return (
    <form>
      <input type="search" placeholder="Search" />
      <button type="submit">Go</button>
    </form>
  );
}`,
    question: 'What will a screen reader announce for the search field?',
    choices: [
      'Search, because the placeholder becomes the accessible name.',
      'The text of the Go button.',
      'Nothing useful, because a placeholder is not a label; add a <label> or aria-label.',
      'An error about the missing form action.',
    ],
    answer: 2,
    why: 'A placeholder is a hint, not an accessible name, and it disappears as soon as the learner types. Give the input a visible <label> (or aria-label) so every screen-reader user hears what it is for.',
  },
  {
    id: 'a11y-clickable-div',
    entryId: 'cant-reach-with-tab',
    snippet: `function SaveButton() {
  return (
    <div className="button" onClick={save}>
      Save
    </div>
  );
}`,
    question: 'A keyboard user presses Tab. What is the problem?',
    choices: [
      'onClick does not fire on a div.',
      'A div is not focusable and has no button role or keyboard handling; render a real <button> instead.',
      'Adding tabIndex={0} alone makes it fully usable.',
      'The class name is not allowed on a div.',
    ],
    answer: 1,
    why: 'A clickable div is skipped by Tab, does not respond to Enter or Space and is not announced as a button. Use <button type="button" onClick={save}> so the browser provides focus, role and keyboard support.',
  },
];

export default drills;
