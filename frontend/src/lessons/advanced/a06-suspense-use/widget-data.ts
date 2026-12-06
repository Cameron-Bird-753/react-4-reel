// Widget data for lesson a06 (docs/architecture/lessons-m15-spec.md section 0
// and section a06). The Good demo and the one-boundary Bad demo read the same
// fixtures through `fakeApi`, but through a promise cache: one promise per
// path, so a render (and a Suspense retry) that happens again reads the same
// promise instead of starting another request. That is the point of the
// `promise-cache` term; the Bad `promise-in-render` demo creates the promise
// inline instead and the cache here is deliberately not used.
import { fakeApi } from '../../../lab/services';
import { labSettings } from '../../../lab/settings';

export type Widget = {
  id: string;
  title: string;
  value: number;
  note: string;
};

export const WIDGET_PATHS = {
  revenue: '/widgets/revenue',
  latency: '/widgets/latency',
} as const;

const FIXTURES: Record<string, Widget> = {
  [WIDGET_PATHS.revenue]: {
    id: 'revenue',
    title: 'Revenue',
    value: 42,
    note: 'index points, up 8% this week',
  },
  [WIDGET_PATHS.latency]: {
    id: 'latency',
    title: 'P95 latency',
    value: 180,
    note: 'milliseconds, down 12 ms',
  },
};

// One promise per path; `resetWidgetCache` is called when a demo mounts so a
// fresh demo session starts with fresh requests.
let cache = new Map<string, Promise<Widget>>();

export function resetWidgetCache(): void {
  cache = new Map();
}

// `extraDelayMs` lets one demo make a widget slower than another without
// changing the shared slow-network setting. The delay is read when the
// promise is created, just like a real request.
export function widgetPromise(path: string, extraDelayMs = 0): Promise<Widget> {
  const cached = cache.get(path);
  if (cached) {
    return cached;
  }
  const fixture = FIXTURES[path];
  const delayMs = labSettings.get().networkDelayMs + extraDelayMs;
  const promise = fakeApi(path, { delayMs, failRate: 0 }, { [path]: fixture });
  cache.set(path, promise);
  return promise;
}
