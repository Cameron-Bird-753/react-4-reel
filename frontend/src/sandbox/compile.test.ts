import { describe, expect, it } from 'vitest';
import { compile } from './compile';

const VALID = `import { useState } from 'react';

type Props = { start: number };
const config = { label: 'Count' } satisfies { label: string };

export default function App({ start = 0 }: Props) {
  const [n, setN] = useState<number>(start);
  return <button onClick={() => setN(n + 1)}>{config.label} {n}</button>;
}
`;

describe('compile', () => {
  it('compiles TSX with a type alias, a generic and satisfies', async () => {
    const result = await compile(VALID);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.code).toContain('require("react/jsx-dev-runtime")');
      expect(result.code).toContain('exports.default');
    }
  }, 20_000);

  it('gives no error without a position for a valid file', async () => {
    const result = await compile(VALID);
    expect(result).toEqual({ ok: true, code: expect.any(String) });
  });

  it('reports a syntax error with 1-based line and column', async () => {
    const result = await compile(
      `import { useState } from 'react';\nexport default function App() {\n  return <div><span></div>;\n}\n`,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.length).toBeGreaterThan(0);
      const first = result.errors[0];
      expect(first.line).toBe(3);
      expect(first.column).toBeGreaterThan(0);
      expect(first.message).not.toBe('');
    }
  });

  it('rejects imports other than react, react-dom and react-dom/client', async () => {
    const result = await compile(`import x from 'lodash';\nexport default function App() { return <p>{String(x)}</p>; }\n`);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].line).toBe(1);
      expect(result.errors[0].column).toBeGreaterThan(0);
      expect(result.errors[0].message).toBe(
        'Only react, react-dom and react-dom/client can be imported here (no packages, no network): "lodash".',
      );
    }
  });

  it('accepts react-dom and react-dom/client imports', async () => {
    const result = await compile(
      `import { flushSync } from 'react-dom';\nimport { createRoot } from 'react-dom/client';\nexport default function App() { return <p>{typeof flushSync}{typeof createRoot}</p>; }\n`,
    );
    expect(result.ok).toBe(true);
  });

  it('reports a missing default export at 1, 1', async () => {
    const result = await compile(`export function App() { return <p>hi</p>; }\n`);
    expect(result).toEqual({
      ok: false,
      errors: [
        {
          line: 1,
          column: 1,
          message:
            'Export the component to show with export default, for example: export default function App() { ... }',
        },
      ],
    });
  });

  it('accepts export default of an identifier', async () => {
    const result = await compile(`function App() { return <p>hi</p>; }\nexport default App;\n`);
    expect(result.ok).toBe(true);
  });

  it('reports the size limit with no position', async () => {
    const result = await compile('a'.repeat(20_001));
    expect(result).toEqual({
      ok: false,
      errors: [{ line: 0, column: 0, message: 'The sandbox takes at most 20,000 characters.' }],
    });
  });
});
