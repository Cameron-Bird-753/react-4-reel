// The heavy work and the clock of the Optimisation demos
// (docs/architecture/visuals-spec.md section 3). `drawChart` burns a fixed
// busy loop so that one render of the chart can be felt. Tests mock this
// module, so no test waits for the loop or checks a time.
export const CHART_LOOPS = 36_000_000;

// Kept so a bundler cannot drop the loop as dead code.
export let lastChecksum = 0;

export function drawChart(): number[] {
  let checksum = 0;
  for (let index = 0; index < CHART_LOOPS; index += 1) {
    checksum = (checksum + index * 7) % 997;
  }
  lastChecksum = checksum;
  return [30, 52, 41, 66, 48, 72, 58, 80];
}

// Runs `work` and says how long it took, as words for the screen.
export function timed<T>(work: () => T): { value: T; cost: string } {
  const start = performance.now();
  const value = work();
  const ms = performance.now() - start;
  return { value, cost: ms < 1 ? 'under 1 ms' : `${Math.round(ms)} ms` };
}
