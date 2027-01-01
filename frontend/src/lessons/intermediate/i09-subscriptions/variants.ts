// The three i09 variants in one place (docs/architecture/lesson-spec.md
// section 2 and docs/architecture/lessons-m14-spec.md section i09): a room
// socket opened in an effect and unsubscribed in its cleanup, a socket opened
// on every room switch with no cleanup, and a socket opened during render.
import type { Variant } from '../../../engine/types';
import goodSource from './LiveRoom.good.tsx?raw';
import noUnsubscribeSource from './no-unsubscribe.bad.tsx?raw';
import subscribeInRenderSource from './subscribe-in-render.bad.tsx?raw';
import { LiveRoom } from './LiveRoom.good';
import { NoUnsubscribe } from './no-unsubscribe.bad';
import { SubscribeInRender } from './subscribe-in-render.bad';

export const goodLiveRoomVariant: Variant = {
  id: 'good',
  label: 'one socket, cleanup on every switch',
  kind: 'good',
  summary:
    'The effect opens the chosen room through fakeSocket(room).subscribe and returns the unsubscribe function as its cleanup. Switching rooms twice still leaves one socket open, and every message arrives once.',
  Demo: LiveRoom,
  source: goodSource,
  highlights: [
    {
      lines: [25, 45],
      note: 'the effect that opens the socket also returns the function that closes it, so a room switch stops the old socket first',
    },
    {
      lines: [30, 40],
      note: 'the listener appends one message per delivery',
    },
    {
      lines: [42, 44],
      note: 'the cleanup calls unsubscribe(); React runs it before the next effect and on unmount',
    },
  ],
};

export const noUnsubscribeVariant: Variant = {
  id: 'bad-no-unsubscribe',
  label: 'no cleanup: sockets pile up',
  kind: 'bad',
  summary:
    'The room effect subscribes but returns no cleanup, so every room switch leaves another socket open. Every open socket adds its own lines, including those from rooms you left, and the State & leaks panel lists the extra subscriptions.',
  Demo: NoUnsubscribe,
  source: noUnsubscribeSource,
  highlights: [
    {
      lines: [27, 44],
      note: 'bad: the effect depends on the room but returns no cleanup, so the previous room keeps its subscription',
    },
    {
      lines: [32, 42],
      note: 'every open subscription keeps its own listener running, so each socket adds its own lines',
    },
    {
      lines: [43, 43],
      note: 'the demo counts the subscriptions it has started; the tracker shows the same list under State & leaks',
    },
  ],
};

export const subscribeInRenderVariant: Variant = {
  id: 'bad-subscribe-in-render',
  label: 'subscribing during render',
  kind: 'bad',
  summary:
    'The socket is opened in the component body instead of an effect. Each render opens another subscription, and each message sets state and renders again, until a module-level guard stops the demo after 20 subscriptions.',
  Demo: SubscribeInRender,
  source: subscribeInRenderSource,
  highlights: [
    {
      lines: [49, 63],
      note: 'bad: this runs during render; a side effect belongs in an effect, which runs after the commit',
    },
    {
      lines: [55, 58],
      note: 'every message sets state, so every message renders again and opens another socket',
    },
    {
      lines: [19, 27],
      note: 'the module-level guard and its reset: the count can survive a render React throws away',
    },
  ],
};

export const i09Variants: Variant[] = [
  goodLiveRoomVariant,
  noUnsubscribeVariant,
  subscribeInRenderVariant,
];
