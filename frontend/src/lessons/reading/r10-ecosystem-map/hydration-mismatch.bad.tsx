// Lesson r10, Bad variant: a simulated hydration mismatch
// (docs/architecture/lessons-m11-spec.md section r10). The demo does not do
// real server rendering: it shows the server text and the client text a date
// reads at two different times, then React's hydration warning, explained.
// Typed TypeScript: no `any`.
import type { CSSProperties } from 'react';

const SERVER_TIME = '7 Dec 2026, 09:00';
const CLIENT_TIME = '7 Dec 2026, 09:01';

// The development message for React 19's hydration error #418
// (https://react.dev/errors/418), shortened. The server text and the client
// text are the marked lines at the end; the list is React's usual causes.
const HYDRATION_WARNING = `Hydration failed because the server rendered text didn't match the client.
As a result this tree will be regenerated on the client.
This can happen if a SSR-ed Client Component used:
- A server/client branch \`if (typeof window !== 'undefined')\`.
- Variable input such as \`Date.now()\` or \`Math.random()\` which changes each time it's called.
- Date formatting in a user's locale which doesn't match the server.

  <OrderTime>
    <p>
+     ${CLIENT_TIME}
-     ${SERVER_TIME}`;

const PANELS_STYLE: CSSProperties = {
  display: 'grid',
  gap: '0.75rem',
  gridTemplateColumns: 'repeat(auto-fit, minmax(14rem, 1fr))',
  marginTop: '0.5rem',
};

const SERVER_STYLE: CSSProperties = {
  padding: '0.6rem 0.75rem',
  border: '1px solid #93c5fd',
  background: '#eff6ff',
};

const CLIENT_STYLE: CSSProperties = {
  padding: '0.6rem 0.75rem',
  border: '1px solid #fca5a5',
  background: '#fef2f2',
};

const TEXT_STYLE: CSSProperties = {
  margin: '0.35rem 0 0',
  fontFamily: 'monospace',
  fontSize: '1rem',
};

const WARNING_STYLE: CSSProperties = {
  margin: '0.5rem 0',
  padding: '0.6rem',
  background: '#f3f4f6',
  border: '1px solid #d1d5db',
  fontFamily: 'monospace',
  fontSize: '0.8rem',
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
};

export function HydrationMismatch() {
  return (
    <div>
      <h2>The server text and the client text</h2>
      <p>
        This is a simulation, not real server rendering: the same component renders twice, once
        on a server at 09:00 and once in the browser at 09:01, and each render reads the clock
        while it calculates. Compare the two texts, then read the warning React prints when it hydrates the
        HTML.
      </p>

      <section aria-label="Server and client text">
        <h3>Same component, two renders</h3>
        <div style={PANELS_STYLE}>
          <article style={SERVER_STYLE}>
            <h4>Server HTML, built at 09:00</h4>
            <p style={TEXT_STYLE} data-text="server">
              Last order: {SERVER_TIME}
            </p>
          </article>
          <article style={CLIENT_STYLE}>
            <h4>Client render at 09:01</h4>
            <p style={TEXT_STYLE} data-text="client">
              Last order: {CLIENT_TIME}
            </p>
          </article>
        </div>
        <p>
          <strong>The two texts differ:</strong> the server wrote &quot;{SERVER_TIME}&quot; into
          the HTML, and the browser&apos;s first render calculated &quot;{CLIENT_TIME}&quot;. The
          component reads the clock while it renders, so the value depends on when and where the
          render runs, not only on props and state.
        </p>
      </section>

      <section aria-label="React hydration warning">
        <h3>What React prints</h3>
        <pre style={WARNING_STYLE}>
          <code>{HYDRATION_WARNING}</code>
        </pre>
        <p>
          The first line says what failed. The end of the message shows both texts as a diff:
          the line marked + is what the browser rendered, the line marked - is what the
          server sent. The list in between is React&apos;s usual causes; here the cause is variable input, <code>Date.now()</code> or a{' '}
          <code>new Date()</code> read during render. React then regenerates the tree on the client, so the server text
          is replaced: the user may see the page flicker or change a moment after it appears.
        </p>
        <p>
          The fix is to make the first client render match the server: pass the time in as a
          prop or read it in an effect after hydration. Hiding the warning with{' '}
          <code>suppressHydrationWarning</code> only silences the message; it does not make the
          two texts agree.
        </p>
      </section>
    </div>
  );
}
