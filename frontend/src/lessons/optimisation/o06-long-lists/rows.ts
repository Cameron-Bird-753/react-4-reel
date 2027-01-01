// The long list of lesson o06 and its measures (docs/architecture/
// visuals-spec.md section 3). Tests mock this module with fewer rows.
export type LogRow = { id: number; text: string };

export const ROW_HEIGHT = 28;
export const SCREEN_HEIGHT = 224;

export const ROWS: LogRow[] = Array.from({ length: 1500 }, (_, index) => ({
  id: index + 1,
  text: `Event ${index + 1}: ${['queue checked', 'cache cleared', 'worker started'][index % 3]}`,
}));
