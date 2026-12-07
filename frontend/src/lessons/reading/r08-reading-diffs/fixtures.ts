// Fixture diffs lesson r08 reads (docs/architecture/lessons-m11-spec.md
// section r08). The diffs, the questions to ask of them and the review comments
// are fixture text, never imported as code: the demos render the text and their
// own small viewers. The Good diff is a clean Chat change with one effect, one
// new state value, a key change and a dependency list; the Bad diff looks like a
// rename and a refactor and hides an interval without cleanup and an index key.

// A small Chat change: subscribe to the room in an effect with its cleanup,
// own the draft in one component, and key the rows by message id.
export const GOOD_CHAT_DIFF = `diff --git a/src/chat/MessageList.tsx b/src/chat/MessageList.tsx
--- a/src/chat/MessageList.tsx
+++ b/src/chat/MessageList.tsx
@@ -1,6 +1,7 @@
-import { useState } from 'react';
+import { useEffect, useState } from 'react';
 import { subscribeToRoom } from './room';
 import type { Message } from './types';
@@ -9,8 +10,22 @@ export function MessageList({ room }: { room: string }) {
 export function MessageList({ room }: { room: string }) {
   const [messages, setMessages] = useState<Message[]>([]);
+  const [draft, setDraft] = useState('');
+
+  useEffect(() => {
+    const unsubscribe = subscribeToRoom(room, setMessages);
+    return unsubscribe;
+  }, [room]);
 
   return (
     <section aria-label="Messages">
       <ul aria-label="Message list">
-        {messages.map((message, index) => (
-          <li key={index}>{message.text}</li>
+        {messages.map((message) => (
+          <li key={message.id}>{message.text}</li>
         ))}
       </ul>
+      <MessageComposer
+        draft={draft}
+        onDraftChange={setDraft}
+        onSend={() => {
+          sendMessage(room, draft);
+          setDraft('');
+        }}
+      />
     </section>
   );
 }
`;

// The four questions the viewer asks of any React diff, with the 1-based line
// ranges of GOOD_CHAT_DIFF each one points at (fixtures/code-viewer uses 1-based
// line numbers).
export type DiffCue = {
  id: string;
  question: string;
  ranges: [number, number][];
  note: string;
};

export const GOOD_CUES: readonly DiffCue[] = [
  {
    id: 'effect',
    question: 'New effect - is there a cleanup?',
    ranges: [[14, 17]],
    note: 'The effect starts a subscription and returns its unsubscribe. A new effect is a resource with an owner: this one stops on a room change and on unmount, so nothing keeps running after the component leaves.',
  },
  {
    id: 'state',
    question: 'New state - who owns it?',
    ranges: [
      [12, 12],
      [28, 35],
    ],
    note: 'The draft has one owner, MessageList. MessageComposer receives the value and the change handler; it keeps no copy of its own, so the typed text cannot drift between two components.',
  },
  {
    id: 'key',
    question: 'Key change - does identity survive?',
    ranges: [[22, 25]],
    note: 'The rows move from index keys to message.id keys, so a message that arrives above or is reordered keeps its component state and its focus instead of inheriting the state of a position.',
  },
  {
    id: 'deps',
    question: 'New dependency - is the deps list right?',
    ranges: [[17, 17]],
    note: 'The dependency list is [room], which is the value the effect reads. A new room re-runs the effect and a new cleanup stops the old subscription, so the list matches what the effect actually uses.',
  },
];

export type ReviewComment = {
  id: string;
  where: string;
  comment: string;
};

// The short review the Good viewer shows: three comments, one per thing the
// reader checked, each saying what was found and why it is safe.
export const GOOD_REVIEW_COMMENTS: readonly ReviewComment[] = [
  {
    id: 'effect',
    where: 'src/chat/MessageList.tsx, the new effect',
    comment:
      'Effect and cleanup: subscribeToRoom returns its unsubscribe and the effect returns it, so a room change and an unmount both stop the old subscription. The deps [room] match the value the effect reads.',
  },
  {
    id: 'state',
    where: 'src/chat/MessageList.tsx, draft state',
    comment:
      'State owner: draft has one owner, MessageList; MessageComposer gets the value and the change handler as props. There is no second copy to fall out of step.',
  },
  {
    id: 'key',
    where: 'src/chat/MessageList.tsx, the list rows',
    comment:
      'Keys: the rows now use message.id instead of the array index, so a message that moves keeps its identity and its state.',
  },
];

// The Bad diff: a rename and a refactor that hides two behaviour changes.
export const HARMLESS_LOOKING_DIFF = `diff --git a/src/chat/RoomPanel.tsx b/src/chat/RoomPanel.tsx
--- a/src/chat/RoomPanel.tsx
+++ b/src/chat/RoomPanel.tsx
@@ -1,7 +1,9 @@
-import { useState } from 'react';
+import { useEffect, useState } from 'react';
 import { Messages } from './messages';
+import { refreshPresence } from './presence';
 import type { Message } from './types';
@@ -14,10 +16,24 @@ export function MessageList({ messages }: { messages: Message[] }) {
-export function MessageList({ messages }: { messages: Message[] }) {
+export function ChatMessageList({ messages }: { messages: Message[] }) {
+  usePresenceRefresh();
   return (
     <ul aria-label="Message list">
-      {messages.map((message) => (
-        <MessageRow key={message.id} message={message} />
+      {messages.map((message, index) => (
+        <ChatRow key={index} message={message} />
       ))}
     </ul>
   );
 }
+
+function usePresenceRefresh() {
+  useEffect(() => {
+    setInterval(refreshPresence, 5000);
+  }, []);
+}
`;

// What the Bad viewer reveals after "Show what changed in behaviour": the two
// changes the rename noise hides.
export type HiddenChange = {
  id: string;
  title: string;
  detail: string;
};

export const HIDDEN_CHANGES: readonly HiddenChange[] = [
  {
    id: 'interval',
    title: 'An interval with no cleanup',
    detail:
      'The refactor extracts usePresenceRefresh, which starts setInterval(refreshPresence, 5000) in an effect and returns nothing. Every mount adds another timer, and the timer keeps calling after the panel unmounts. It looks like a tidy helper and is a leaked resource.',
  },
  {
    id: 'index-key',
    title: 'The list key changed to the index',
    detail:
      'The rename also moved the key from message.id to index. When a message arrives at the top or the list is reordered, each row keeps the state of its old position instead of its message, so an open editor, a focus or a hover can land on the wrong message.',
  },
];
