// Lesson r04, Good variant: messages are rendered as text, so React escapes
// them; only https: URLs become links, and the fake API call returns data
// without a key because the key stays on the server (docs/architecture/
// lessons-m8-spec.md section r04). Typed TypeScript: typed props and data, no
// `any` and no assertion.
import { useEffect, useState } from '@lab/react';
import { fakeApi } from '../../../lab/services';
import { MESSAGES } from './fixtures';
import type { ChatMessage } from './fixtures';

const messageFixtures: Record<string, ChatMessage[]> = { '/messages': MESSAGES };

function MessageLink({ url }: { url: string }) {
  if (!url.startsWith('https:')) {
    return <em>Link not shown: only https: links are made clickable.</em>;
  }
  return <a href={url}>Open link</a>;
}

export function SafeMessage() {
  const [messages, setMessages] = useState<ChatMessage[] | null>(null);

  useEffect(() => {
    let ignore = false;
    fakeApi('/messages', { delayMs: 0 }, messageFixtures)
      .then((data) => {
        if (!ignore) {
          setMessages(data);
        }
      })
      .catch(() => {
        if (!ignore) {
          setMessages([]);
        }
      });
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div>
      <h2>Safe message</h2>
      <p>
        Messages arrive through fakeApi as plain text. React escapes each one, so the
        markup in a message is shown to the reader and never becomes an element.
      </p>
      <p>API key: kept on the server. The browser receives the messages without a key.</p>

      {messages === null ? (
        <p>Loading messages...</p>
      ) : (
        <ul aria-label="Messages">
          {messages.map((message) => (
            <li key={message.id}>
              <strong>{`${message.author}: `}</strong>
              <span>{message.text}</span>
              {message.url && (
                <>
                  {' '}
                  <MessageLink url={message.url} />
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
