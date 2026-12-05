// Lesson r04, Bad variant: message text goes into the DOM as raw HTML. The
// image in one fixture message carries an empty, harmless onerror handler; the
// demo checks its own DOM after rendering and reports the handler it found.
// No script from the data ever runs (docs/architecture/lessons-m8-spec.md
// section r04).
import { useEffect, useRef, useState } from '@lab/react';
import { MESSAGES } from './fixtures';

const ONERROR_FINDING =
  'An element with an onerror handler was inserted: in a browser, code from the message would run.';

export function InnerHtml() {
  const messagesRef = useRef<HTMLDivElement>(null);
  const [finding, setFinding] = useState('');

  useEffect(() => {
    const container = messagesRef.current;
    if (!container) {
      return;
    }
    setFinding(
      container.querySelector('[onerror]')
        ? ONERROR_FINDING
        : 'No onerror handler was inserted.',
    );
  }, []);

  return (
    <div>
      <h2>Messages with inner HTML</h2>
      <p>
        Each message is written with dangerouslySetInnerHTML, so the browser parses the
        message text as markup instead of showing it as text.
      </p>
      <div ref={messagesRef} aria-label="Messages">
        {MESSAGES.map((message) => (
          <article key={message.id}>
            <h3>{message.author}</h3>
            <p dangerouslySetInnerHTML={{ __html: message.text }} />
          </article>
        ))}
      </div>
      <p role="status">{finding}</p>
    </div>
  );
}
