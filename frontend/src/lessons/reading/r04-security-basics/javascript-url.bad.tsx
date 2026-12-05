// Lesson r04, Bad variant: a link whose address comes from message data as a
// javascript: URL. React 19 replaces that address with a throwing URL before it
// reaches the DOM; the demo reads back the rendered href and shows what the
// test sees. Nothing from the message runs (docs/architecture/
// lessons-m8-spec.md section r04).
import { useEffect, useRef, useState } from '@lab/react';
import { MESSAGES } from './fixtures';

const DATA_URL =
  MESSAGES.find((message) => message.url?.startsWith('javascript:'))?.url ??
  'javascript:void 0';

export function JavascriptUrl() {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const [renderedHref, setRenderedHref] = useState('(not read yet)');

  useEffect(() => {
    setRenderedHref(linkRef.current?.getAttribute('href') ?? '(no href)');
  }, []);

  return (
    <div>
      <h2>Javascript URL link</h2>
      <p>
        The message supplies the link address. The code puts it straight into href without
        checking the protocol.
      </p>
      <p>
        <a ref={linkRef} href={DATA_URL}>
          Open the message link
        </a>
      </p>
      <p>
        What the DOM got as href: <code>{renderedHref}</code>
      </p>
      <p>
        React 19 replaces a javascript: URL with a throwing URL, so clicking the link cannot
        run code from the message. The safe fix is to allow only https: addresses.
      </p>
    </div>
  );
}
