// Field Guide entry: a secret visible in the browser (lesson r04,
// docs/architecture/lesson-spec.md section 11 and the seed line "Secret visible
// in the browser"). No demo: the section lists the entry with lesson r04 but no
// demo, so the causes point at the lesson's secret-in-bundle variant and at
// DevTools instead.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'secret-visible-in-browser',
  symptom:
    'An API key, token or password appears in the downloaded client code or in a VITE_ environment variable, so any visitor can read it and use the service as the app.',
  plainSymptom: 'Secret visible in the browser',
  category: 'security',
  causes: [
    {
      cause:
        'A key is written as a constant in client code. The build includes its text in the bundle, and every visitor downloads the bundle, so the key is public.',
      howToConfirm: [
        {
          tool: "The bundle box (r04's Bad secret in bundle variant)",
          steps: [
            'Select "Bad: secret in bundle" and read the box "What anyone can read in the bundle": the fake key DEMO-KEY-not-real-0000 is shown as part of the client code.',
            'Read the text beside it: a real key in that place would be readable by anyone who loads the app.',
          ],
        },
        {
          tool: 'DevTools > Sources (search the bundle)',
          steps: [
            'Load the built app, open DevTools > Sources and search all files for a distinctive part of the key.',
            'If the search finds it, the key is public; rotate it before moving the call to the server.',
          ],
        },
      ],
      fix: 'Keep the key on the server. The browser calls your own endpoint without the key, and the server adds it to the request to the other service; never ship the key in client code.',
    },
    {
      cause:
        'A key is put in an import.meta.env variable, usually with a VITE_ prefix, in the belief that environment variables stay hidden. Vite replaces each VITE_ value with its text at build time, so it is inlined into the bundle.',
      howToConfirm: [
        {
          tool: 'Search client code for import.meta.env',
          steps: [
            'Search the client code for "import.meta.env" and read every VITE_ name it exposes.',
            'Treat every VITE_ value as public: the prefix marks values that are allowed into the client bundle.',
            'Follow the value to where it is used: a key passed into a fetch header from import.meta.env is in the bundle.',
          ],
        },
        {
          tool: 'The build output',
          steps: [
            'Run the production build and search the generated JavaScript for the key text.',
            'Finding it confirms the key was inlined rather than kept on a server.',
          ],
        },
      ],
      fix: 'Move the call to a server endpoint that owns the key. Use import.meta.env only for values that are safe to publish, such as a public API base URL or a feature flag.',
    },
  ],
  concepts: ['ownership'],
  lessons: ['r04'],
  learnMore: `I am learning React (reading level). Explain why API keys and environment variables in a frontend bundle are readable, and how to keep a secret on the server. I understand function components, props and client-side requests.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
