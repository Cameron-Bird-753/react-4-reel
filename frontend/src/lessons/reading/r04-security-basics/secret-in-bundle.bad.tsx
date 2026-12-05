// Lesson r04, Bad variant: a fake API key written in client code. The key is
// invented and harmless (no provider-like prefix), but it shows what anyone can
// read in the bundle (docs/architecture/lessons-m8-spec.md section r04).
const DEMO_API_KEY = 'DEMO-KEY-not-real-0000';

const CLIENT_CODE = `const DEMO_API_KEY = '${DEMO_API_KEY}';

fetch('/api/messages', {
  headers: { Authorization: \`Bearer ${DEMO_API_KEY}\` },
});`;

export function SecretInBundle() {
  return (
    <div>
      <h2>Secret in the bundle</h2>
      <p>
        This fake key lives in the client code, so it ships to every browser that loads the
        app.
      </p>
      <section aria-label="What anyone can read in the bundle">
        <h3>What anyone can read in the bundle</h3>
        <pre>
          <code>{CLIENT_CODE}</code>
        </pre>
        <p>
          Open DevTools &gt; Sources and search the bundle: the key is there, in plain text.
          Keep the real key on the server and call your own endpoint instead.
        </p>
      </section>
    </div>
  );
}
