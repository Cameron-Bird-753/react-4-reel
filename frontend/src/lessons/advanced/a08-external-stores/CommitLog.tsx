// The "values in this commit" log shared by the a08 demos (docs/architecture/
// lessons-m16-spec.md section a08). A widget reports the number it displayed
// from its own layout effect; the parent's layout effect runs after the
// children, so it can read every widget's value for the commit that just
// finished and append one line. The log keeps earlier lines, which makes a
// mismatch visible long enough to read: on a fast burst the bad variant's
// copies land at different times, so at least one line shows two numbers.
//
// The log is instrumentation for the lesson, not part of the store. A widget
// can re-render without its parent (useSyncExternalStore re-renders only the
// subscriber), so a changed value also bumps `frame`; that re-renders the
// parent and re-runs its layout effect, which is when a line can be added.
import { useCallback, useLayoutEffect, useRef, useState } from '@lab/react';

export type CommitEntry = {
  seq: number;
  values: number[];
  mismatch: boolean;
};

export type CommitReporter = (id: string, value: number) => void;

export type CommitLogState = {
  report: CommitReporter;
  entries: CommitEntry[];
  latest: CommitEntry | null;
};

const MAX_ENTRIES = 12;

// `ids` is a module-level constant in each demo, so the hook can read it on
// every render without a dependency list.
export function useCommitLog(ids: readonly string[]): CommitLogState {
  const displayed = useRef<Record<string, number>>({});
  const lastKey = useRef('');
  const lastFrame = useRef(-1);
  const seq = useRef(0);
  const [entries, setEntries] = useState<CommitEntry[]>([]);
  const [frame, setFrame] = useState(0);

  const report = useCallback<CommitReporter>((id, value) => {
    const previous = displayed.current[id];
    displayed.current[id] = value;
    // The first report of a mount does not bump the frame: the mount layout
    // effect below already reads every widget once.
    if (previous !== undefined && previous !== value) {
      setFrame((current) => current + 1);
    }
  }, []);

  useLayoutEffect(() => {
    if (frame === lastFrame.current) {
      return;
    }
    lastFrame.current = frame;

    let complete = true;
    const values = ids.map((id) => {
      const value = displayed.current[id];
      if (typeof value !== 'number') {
        complete = false;
        return 0;
      }
      return value;
    });
    if (!complete) {
      return;
    }

    const key = values.join(' / ');
    if (key === lastKey.current) {
      return;
    }
    lastKey.current = key;
    seq.current += 1;
    const entry: CommitEntry = {
      seq: seq.current,
      values,
      mismatch: new Set(values).size > 1,
    };
    setEntries((current) => [...current.slice(-(MAX_ENTRIES - 1)), entry]);
  }, [ids, frame]);

  return { report, entries, latest: entries[entries.length - 1] ?? null };
}

export function CommitLogView({ entries }: { entries: CommitEntry[] }) {
  const latest = entries[entries.length - 1];
  const latestValues = latest ? latest.values.join(' / ') : 'waiting for the first commit';
  const latestVerdict = latest
    ? latest.mismatch
      ? '(two widgets disagree)'
      : '(all equal)'
    : '';

  return (
    <div>
      <p data-testid="commit-values" data-mismatch={latest?.mismatch ? 'true' : 'false'}>
        Values in this commit: {latestValues} {latestVerdict}
      </p>
      <ol aria-label="Commit log">
        {entries.map((entry) => (
          <li key={entry.seq}>
            Commit {entry.seq}: {entry.values.join(' / ')}
            {entry.mismatch ? ' - two widgets disagree' : ' - all equal'}
          </li>
        ))}
      </ol>
    </div>
  );
}
