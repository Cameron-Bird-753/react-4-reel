// Security drills: docs/architecture/practice-spec.md section 2. Each drill
// trains the Field Guide entry named by `entryId`.
import type { Drill } from '../types';

const drills: Drill[] = [
  {
    id: 'security-dangerous-html',
    entryId: 'script-runs-from-user-text',
    snippet: `function Comment({ text }: { text: string }) {
  return <div dangerouslySetInnerHTML={{ __html: text }} />;
}`,
    question: 'A visitor types <img src=x onerror="steal()"> into a comment. What is the risk?',
    choices: [
      'React escapes dangerouslySetInnerHTML, so nothing runs.',
      "The HTML and its event handler can run in other visitors' browsers; render the text normally or sanitize it.",
      'Only the author sees the comment, so it is safe.',
      'img tags are ignored inside dangerouslySetInnerHTML.',
    ],
    answer: 1,
    why: 'dangerouslySetInnerHTML inserts raw HTML, so a visitor can inject markup whose event handlers run for everyone who views it. Render untrusted text as a child ({text}) or sanitize it with a vetted library.',
  },
  {
    id: 'security-secret-in-bundle',
    entryId: 'secret-visible-in-browser',
    snippet: `const API_KEY = 'example-key-not-real';

fetch('https://api.example.com/items', {
  headers: { Authorization: 'Bearer ' + API_KEY },
});`,
    question: 'Why is putting this key in frontend code a problem?',
    choices: [
      'fetch cannot send an Authorization header.',
      'const values are removed in production builds.',
      'The built bundle is public, so anyone can read the key; keep secrets on a server.',
      'Keys only work in development mode.',
    ],
    answer: 2,
    why: 'Everything the browser runs is downloadable, and source maps make it easier. A key shipped to the frontend is public; proxy the request through a server that holds the secret instead.',
  },
];

export default drills;
