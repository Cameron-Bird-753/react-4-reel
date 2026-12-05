// The two i12 variants in one place (docs/architecture/lesson-spec.md section
// 2 and docs/architecture/lessons-m14-spec.md section i12): the Team Chat lab
// app with every intermediate rule in place, and the same app with one seeded
// bug from each earlier lesson. The highlights mark the lines the lesson text
// asks the learner to compare.
import type { Variant } from '../../../engine/types';
import goodSource from './TeamChat.good.tsx?raw';
import badSource from './seeded-chat-bugs.bad.tsx?raw';
import { TeamChat } from './TeamChat.good';
import { SeededChatBugs } from './seeded-chat-bugs.bad';

export const goodTeamChatVariant: Variant = {
  id: 'good',
  label: 'one room, one socket',
  kind: 'good',
  summary:
    'Team Chat with every rule in place: the room socket is cleaned up on every switch, the context values are memoised and split so typing does not re-render the room list, the presence count is calculated during render, focus returns to the button that opened the room details, and each widget has its own error boundary.',
  Demo: TeamChat,
  source: goodSource,
  highlights: [
    {
      lines: [300, 319],
      note: 'the effect owns the subscription and returns the unsubscribe function, so a room switch closes the old socket first',
    },
    {
      lines: [333, 351],
      note: 'derived counts are calculated during render, and each context value is memoised with only the values it carries',
    },
    {
      lines: [251, 263],
      note: 'focus moves into the room-details field on open and returns to the button that opened it on close',
    },
    {
      lines: [366, 378],
      note: 'each widget sits in its own error boundary, so one broken widget cannot take the rest of the chat down',
    },
  ],
};

export const seededChatBugsVariant: Variant = {
  id: 'bad-six-seeded-bugs',
  label: 'six seeded bugs',
  kind: 'bad',
  summary:
    'The same Team Chat with six bugs, one from each earlier lesson: a new context value on every render, a socket with no unsubscribe, a presence count kept in state and synced by an effect, no focus return after the dialog, one error boundary around the whole chat and a useState behind a condition. The lesson text hides the answers behind a Bug hunt list.',
  Demo: SeededChatBugs,
  source: badSource,
  highlights: [
    {
      lines: [350, 364],
      note: 'bug 1 (i07): the context value is a new object on every render, so every consumer re-renders on each keystroke',
    },
    {
      lines: [311, 327],
      note: 'bug 2 (i09): the socket effect returns no cleanup, so every room switch leaves another subscription alive',
    },
    {
      lines: [306, 336],
      note: 'bug 3 (i02): the presence count is a second copy in state that an effect fills in after the commit',
    },
    {
      lines: [240, 276],
      note: 'bug 4 (i04): the dialog moves focus in, but nothing puts it back on the opener after close',
    },
    {
      lines: [400, 404],
      note: 'bug 5 (i10): one boundary wraps the whole chat, so the reactions widget has no boundary of its own',
    },
    {
      lines: [186, 192],
      note: 'bug 6 (i08): useState runs only while the draft box is shown, so the hook list shrinks when it is hidden',
    },
  ],
};

export const i12Variants: Variant[] = [goodTeamChatVariant, seededChatBugsVariant];
