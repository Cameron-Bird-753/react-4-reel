// Simulated chart work for lesson a05 (docs/architecture/lessons-m15-spec.md
// section 0 "Heavy work" and section a05). The browser burns a bounded busy
// loop, at most about 30 ms per row, so a synchronous render is slow enough to
// see. The tests replace `burnChartWork` and `now` with counters (see
// demos.test.tsx), so no test waits on the loop and the reported delay is
// deterministic.
export type ChartTab = 'latency' | 'throughput';

export type ChartRow = {
  id: number;
  label: string;
  value: number;
};

export const CHART_ROWS = 12;

// Roughly one visible chunk of work per row. Small enough to keep the browser
// responsive between rows, large enough that 12 rows show a clear delay.
const ITERATIONS_PER_ROW = 1_500_000;

const LABELS = [
  'Ingest',
  'Queue',
  'Latency',
  'Errors',
  'Throughput',
  'Cache',
  'Workers',
  'Retries',
  'P95',
  'P99',
  'Saturation',
  'Drops',
];

// Kept so a bundler cannot discard the loop as dead code.
export let lastChartChecksum = 0;

// The clock the demos use for the delay meter. Tests swap it for a counter.
export function now(): number {
  return performance.now();
}

// The bounded busy loop. `rowCount` rows are always processed, whatever the
// filter leaves visible, so narrowing the filter does not hide the cost.
export function burnChartWork(rowCount: number): void {
  let checksum = 0;
  for (let row = 0; row < rowCount; row += 1) {
    for (let index = 0; index < ITERATIONS_PER_ROW; index += 1) {
      checksum = (checksum + index * 7) % 997;
    }
  }
  lastChartChecksum = checksum;
}

// The chart data is built from the filter and the selected tab; the heavy loop
// runs first, exactly as a real chart library would recompute all series.
export function chartRowsFor(filter: string, tab: ChartTab): ChartRow[] {
  const needle = filter.trim().toLowerCase();
  const base = tab === 'throughput' ? 60 : 20;
  return LABELS.map((label, index) => ({
    id: index + 1,
    label,
    value: base + index * 3,
  })).filter((row) => needle === '' || row.label.toLowerCase().includes(needle));
}

export function buildChartRows(filter: string, tab: ChartTab): ChartRow[] {
  burnChartWork(CHART_ROWS);
  return chartRowsFor(filter, tab);
}
