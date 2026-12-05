// The four r04 variants in one place (docs/architecture/lesson-spec.md
// section 2 and docs/architecture/lessons-m8-spec.md section r04): one safe
// message and three Bad variants, each showing one way data from a message turns
// into code or a leaked secret.
import type { Variant } from '../../../engine/types';
import goodSource from './SafeMessage.good.tsx?raw';
import innerHtmlSource from './inner-html.bad.tsx?raw';
import javascriptUrlSource from './javascript-url.bad.tsx?raw';
import secretSource from './secret-in-bundle.bad.tsx?raw';
import { SafeMessage } from './SafeMessage.good';
import { InnerHtml } from './inner-html.bad';
import { JavascriptUrl } from './javascript-url.bad';
import { SecretInBundle } from './secret-in-bundle.bad';

export const goodSafeMessageVariant: Variant = {
  id: 'good',
  label: 'safe message',
  kind: 'good',
  summary:
    'Messages render as text, so React escapes the markup in one of them and shows it word for word. Only https: URLs become links, and the fake request returns the messages without any key because the key stays on the server.',
  Demo: SafeMessage,
  source: goodSource,
  highlights: [
    {
      lines: [13, 18],
      note: 'the link is made only when the data URL starts with https:, so a javascript: URL can never reach href',
    },
    {
      lines: [25, 39],
      note: 'the fake API request returns the messages and no key: the key would belong on the server',
    },
    {
      lines: [48, 48],
      note: 'the API key is described as kept on the server, not shipped to the browser',
    },
    {
      lines: [53, 57],
      note: 'each message text is a React child, so React escapes it and the <img ...> stays text',
    },
  ],
};

export const innerHtmlVariant: Variant = {
  id: 'bad-inner-html',
  label: 'inner HTML',
  kind: 'bad',
  summary:
    'The same messages are written with dangerouslySetInnerHTML, so the browser parses the text as markup. After rendering, the demo finds an element with an onerror handler in its own DOM and says that in a browser the code from the message would run.',
  Demo: InnerHtml,
  source: innerHtmlSource,
  highlights: [
    {
      lines: [21, 25],
      note: 'after the render the demo looks in its own DOM for an onerror handler and reports what it finds',
    },
    {
      lines: [35, 42],
      note: 'the message list is written with dangerouslySetInnerHTML instead of rendering text children',
    },
    {
      lines: [39, 39],
      note: 'the line that hands the message text to the DOM as raw HTML',
    },
  ],
};

export const javascriptUrlVariant: Variant = {
  id: 'bad-javascript-url',
  label: 'javascript: URL',
  kind: 'bad',
  summary:
    'A message supplies its link address as a javascript: URL, and the code puts it straight into href. React 19 replaces that address with a throwing URL, and the demo reads the rendered href back so the learner sees what the browser was given.',
  Demo: JavascriptUrl,
  source: javascriptUrlSource,
  highlights: [
    {
      lines: [9, 11],
      note: 'the link address comes from message data and is never checked for its protocol',
    },
    {
      lines: [17, 19],
      note: 'after the render the demo reads the href the DOM actually received',
    },
    {
      lines: [29, 31],
      note: 'the data URL goes straight into href, which is where the danger would enter',
    },
    {
      lines: [33, 34],
      note: 'the rendered href is shown: React 19 replaced it with a throwing URL',
    },
  ],
};

export const secretInBundleVariant: Variant = {
  id: 'bad-secret-in-bundle',
  label: 'secret in bundle',
  kind: 'bad',
  summary:
    'A fake API key is written in the client code, so it ships to every browser. The box shows the code anyone can read in the bundle, and the demo says to keep the real key on the server instead.',
  Demo: SecretInBundle,
  source: secretSource,
  highlights: [
    {
      lines: [4, 4],
      note: 'a fake key written in client code: every browser that loads the app receives it',
    },
    {
      lines: [6, 10],
      note: 'the client code that would send the key with a request',
    },
    {
      lines: [20, 28],
      note: 'the box that shows what anyone can read in the bundle',
    },
  ],
};

export const r04Variants: Variant[] = [
  goodSafeMessageVariant,
  innerHtmlVariant,
  javascriptUrlVariant,
  secretInBundleVariant,
];
