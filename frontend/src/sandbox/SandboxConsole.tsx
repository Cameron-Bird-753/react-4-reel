export type ConsoleLine = { level: 'log' | 'warn' | 'error'; text: string };

type Props = {
  lines: ConsoleLine[];
  onClear: () => void;
};

const MAX_LINES = 200;

// What the learner's code logged (docs/architecture/sandbox-spec.md section 5).
// Every line shows its level as a word and its text as text, never as HTML.
export function SandboxConsole({ lines, onClear }: Props) {
  const hidden = Math.max(0, lines.length - MAX_LINES);
  const shown = hidden > 0 ? lines.slice(hidden) : lines;
  return (
    <section className="sandbox-console" aria-label="Console">
      <div className="sandbox-console-head">
        <h3>Console</h3>
        <button type="button" onClick={onClear}>
          Clear console
        </button>
      </div>
      {hidden > 0 && <p className="sandbox-console-hidden">{hidden} older lines hidden</p>}
      {lines.length === 0 && <p className="sandbox-console-empty">No console output yet.</p>}
      <ol className="sandbox-console-lines" role="log" aria-label="Console output">
        {shown.map((line, index) => (
          <li key={hidden + index} className={`sandbox-console-line sandbox-console-${line.level}`}>
            <span className="sandbox-console-level">{line.level}</span> <span>{line.text}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
