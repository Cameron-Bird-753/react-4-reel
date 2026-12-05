// Fixture data for lesson r04: the chat messages are data, never imported as
// code (docs/architecture/lessons-m8-spec.md, Reading track notes). One message
// carries HTML in its text and one carries a javascript: URL, so the demos can
// show what React does with each without any real script running.

export type ChatMessage = {
  id: string;
  author: string;
  text: string;
  url?: string;
};

export const MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    author: 'Design Lead',
    text: 'The new screen is ready for a first look.',
  },
  {
    id: 'msg-2',
    author: 'Support Lead',
    // Markup inside a message: the empty onerror body is harmless, and the
    // demos never let it run as code.
    text: '<img src="x" onerror="">',
  },
  {
    id: 'msg-3',
    author: 'QA Engineer',
    text: 'Notes from the demo are in this link.',
    url: 'https://example.test/demo-notes',
  },
  {
    id: 'msg-4',
    author: 'Product Owner',
    text: 'This message supplies its own link.',
    url: "javascript:alert('demo')",
  },
];
