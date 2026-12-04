// Own line diff (docs/architecture/engine-spec.md section 10): compares two
// versions of a source file so the code viewer can mark the lines of a bad
// variant that differ from the first good variant. Plain LCS over lines, no
// package. Marks are text (`+` added, `~` changed) because colour alone is
// never the only signal.

export type DiffKind = 'same' | 'added' | 'removed' | 'changed';

export type DiffRow = {
  kind: DiffKind;
  // The line as it appears in the second text; for `removed` the line that is
  // only in the first text.
  line: string;
  // The matching line of the first text, set only for `changed`.
  before?: string;
};

type Op = { kind: 'same' | 'added' | 'removed'; line: string };

// Longest common subsequence lengths: table[i][j] is the LCS length of the
// first i lines of `a` and the first j lines of `b`. Small lesson sources, so
// the quadratic table is fine.
function lcsTable(a: string[], b: string[]): number[][] {
  const table: number[][] = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0),
  );
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      table[i][j] =
        a[i - 1] === b[j - 1]
          ? table[i - 1][j - 1] + 1
          : Math.max(table[i - 1][j], table[i][j - 1]);
    }
  }
  return table;
}

// A removed line followed by an added line at the same position is one
// `changed` line, so the viewer can mark it `~` instead of a `-`/`+` pair.
function coalesce(ops: Op[]): DiffRow[] {
  const rows: DiffRow[] = [];
  let index = 0;
  while (index < ops.length) {
    const op = ops[index];
    if (op.kind === 'same') {
      rows.push({ kind: 'same', line: op.line });
      index += 1;
      continue;
    }

    const removed: string[] = [];
    const added: string[] = [];
    while (index < ops.length && ops[index].kind !== 'same') {
      const blockOp = ops[index];
      if (blockOp.kind === 'removed') {
        removed.push(blockOp.line);
      } else {
        added.push(blockOp.line);
      }
      index += 1;
    }

    const paired = Math.min(removed.length, added.length);
    for (let k = 0; k < paired; k += 1) {
      rows.push({ kind: 'changed', line: added[k], before: removed[k] });
    }
    for (let k = paired; k < removed.length; k += 1) {
      rows.push({ kind: 'removed', line: removed[k] });
    }
    for (let k = paired; k < added.length; k += 1) {
      rows.push({ kind: 'added', line: added[k] });
    }
  }
  return rows;
}

export function lineDiff(before: string, after: string): DiffRow[] {
  const a = before.split('\n');
  const b = after.split('\n');
  const table = lcsTable(a, b);

  // Walk the table backwards, then reverse, to get the script in reading order.
  const ops: Op[] = [];
  let i = a.length;
  let j = b.length;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) {
      ops.push({ kind: 'same', line: a[i - 1] });
      i -= 1;
      j -= 1;
    } else if (j > 0 && (i === 0 || table[i][j - 1] >= table[i - 1][j])) {
      ops.push({ kind: 'added', line: b[j - 1] });
      j -= 1;
    } else {
      ops.push({ kind: 'removed', line: a[i - 1] });
      i -= 1;
    }
  }
  ops.reverse();

  return coalesce(ops);
}

export type DiffMark = '+' | '~';

// The mark per 1-based line of `after`: `+` for a line only in `after`, `~`
// for a line that replaced a line of `before`. Removed lines have no line in
// `after`, so they get no mark; the viewer shows only the variant's own lines.
export function diffMarks(before: string, after: string): Map<number, DiffMark> {
  const marks = new Map<number, DiffMark>();
  let lineNumber = 1;
  for (const row of lineDiff(before, after)) {
    if (row.kind === 'removed') {
      continue;
    }
    if (row.kind === 'changed') {
      marks.set(lineNumber, '~');
    } else if (row.kind === 'added') {
      marks.set(lineNumber, '+');
    }
    lineNumber += 1;
  }
  return marks;
}
