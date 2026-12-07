// Lesson r09, Good variant: read an error message and its stack by its parts
// (docs/architecture/lessons-m11-spec.md section r09). Pick one of five error
// fixtures and the viewer splits it into the message, where it happened, the
// component stack (when React has one), the first frame that names your own
// code, and the next step. The error text is a fixture in fixtures.ts, never
// imported as code. Typed TypeScript: typed props and state, no `any`.
import { useState } from '@lab/react';
import type { CSSProperties } from 'react';
import { ERROR_FIXTURES } from './fixtures';
import type { ErrorFixture } from './fixtures';

const KIND_LABELS: Record<ErrorFixture['kind'], string> = {
  react: 'React render error',
  typescript: 'TypeScript compile error',
  browser: 'Browser TypeError',
  network: 'Network error',
  minified: 'Minified production error',
};

const RAW_STYLE: CSSProperties = {
  margin: '0.5rem 0',
  padding: '0.6rem',
  background: '#f3f4f6',
  border: '1px solid #d1d5db',
  fontFamily: 'monospace',
  fontSize: '0.8rem',
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
};

export function ErrorReader() {
  const [activeId, setActiveId] = useState(ERROR_FIXTURES[0].id);

  const active: ErrorFixture =
    ERROR_FIXTURES.find((fixture) => fixture.id === activeId) ?? ERROR_FIXTURES[0];

  return (
    <div>
      <h2>Read the error by its parts</h2>
      <p>
        Pick an error and read it the way the Console prints it: the first line is the
        message, the frames below are the call stack, and React adds a component stack
        when the error happened during a render. The part to act on is the first frame
        that names your own code, or the decoder link when the build is minified.
      </p>

      <section aria-label="Error fixtures">
        <h3>Pick an error</h3>
        <ul>
          {ERROR_FIXTURES.map((fixture) => (
            <li key={fixture.id}>
              <button
                type="button"
                aria-pressed={fixture.id === active.id}
                onClick={() => setActiveId(fixture.id)}
              >
                {fixture.title}
              </button>{' '}
              <span>({KIND_LABELS[fixture.kind]})</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Raw error">
        <h3>The error text</h3>
        <pre style={RAW_STYLE}>
          <code>{active.raw}</code>
        </pre>
      </section>

      <section aria-label="Error parts">
        <h3>The parts</h3>
        <dl>
          <dt>Message</dt>
          <dd data-part="message">{active.message}</dd>

          <dt>Where</dt>
          <dd data-part="where">{active.where}</dd>

          <dt>Component stack</dt>
          <dd data-part="component-stack">
            {active.componentStack ??
              'No component stack: the error did not happen during a React render.'}
          </dd>

          <dt>Your first frame</dt>
          <dd data-part="first-frame">{active.firstFrame}</dd>

          <dt>Next step</dt>
          <dd data-part="next-step">{active.nextStep}</dd>
        </dl>
      </section>
    </div>
  );
}
