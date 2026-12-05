// Guard for the hard-coded highlight ranges of b20: every range in variants.ts
// must stay inside the demo source it points at, so a moved or shortened demo
// fails here before the code viewer marks lines past the end of the file.
import { expect, it } from 'vitest';
import { b20Variants } from './variants';

function lineCount(source: string): number {
  return source.replace(/\n$/, '').split('\n').length;
}

for (const variant of b20Variants) {
  it(`keeps the ${variant.id} highlight ranges inside its demo source`, () => {
    expect(variant.source.length).toBeGreaterThan(0);
    expect(variant.highlights?.length ?? 0).toBeGreaterThan(0);

    const lines = lineCount(variant.source);
    for (const highlight of variant.highlights ?? []) {
      const [start, end] = highlight.lines;
      expect(Number.isInteger(start)).toBe(true);
      expect(Number.isInteger(end)).toBe(true);
      expect(start).toBeGreaterThanOrEqual(1);
      expect(end).toBeLessThanOrEqual(lines);
      expect(start).toBeLessThanOrEqual(end);
      expect(highlight.note.trim().length).toBeGreaterThan(0);
    }
  });
}
