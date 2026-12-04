// State & leaks panel: live hook values per instance and the resources that are
// still alive (docs/architecture/engine-spec.md section 9).
//
// Both stores notify in a microtask and return a stable snapshot between
// changes, so the panel reads them with `useSyncExternalStore`. Instances are
// listed mounted first, then unmounted (marked in text, not only in colour).
// Hook values use a JSON-like preview of at most 80 characters. A resource
// that is still alive after its owner (or the demo) unmounted is a leak: it is
// styled red and says `LEAK: ...` in words.

import { useSyncExternalStore } from 'react';
import type { Resource } from '../lab/resources';
import { labResources } from '../lab/resources';
import type { HookValue, InstanceValues } from '../lab/values';
import { labValues } from '../lab/values';
import { instanceLabel } from './eventText';

export const PREVIEW_MAX = 80;

function nowMs(): number {
  return typeof performance === 'undefined' ? Date.now() : performance.now();
}

// JSON-like text for a hook value: strings are quoted, objects are compact
// JSON. Values that cannot be serialised (a DOM node in a ref, a cycle) fall
// back to their string form instead of throwing.
function formatUnknown(value: unknown): string {
  if (typeof value === 'string') {
    return JSON.stringify(value);
  }
  if (typeof value === 'function') {
    return 'function';
  }
  if (typeof value === 'bigint') {
    return `${value}n`;
  }
  if (typeof value === 'undefined') {
    return 'undefined';
  }
  try {
    const json = JSON.stringify(value);
    return json === undefined ? String(value) : json;
  } catch {
    return String(value);
  }
}

// The value preview: at most `max` characters, with an ellipsis when cut.
export function previewValue(value: unknown, max: number = PREVIEW_MAX): string {
  const text = formatUnknown(value);
  if (text.length <= max) {
    return text;
  }
  return `${text.slice(0, max - 1)}…`;
}

function ageText(startedAt: number): string {
  const seconds = Math.max(0, (nowMs() - startedAt) / 1000);
  return `${seconds.toFixed(1)} s`;
}

function ownerText(resource: Resource): string {
  if (!resource.owner) {
    return 'none (demo event)';
  }
  return instanceLabel(resource.owner.comp, resource.owner.instance);
}

function leakText(resource: Resource): string {
  return resource.owner === null ? 'LEAK: demo unmounted' : 'LEAK: owner unmounted';
}

function HookRow({ hook }: { hook: HookValue }) {
  return (
    <li className="state-hook">
      <span className="state-hook-kind">
        hook {hook.hook} ({hook.kind})
      </span>{' '}
      <span className="state-preview">{previewValue(hook.value)}</span>
    </li>
  );
}

function InstanceSection({ instance }: { instance: InstanceValues }) {
  const label = instanceLabel(instance.comp, instance.instance);
  return (
    <section className="state-instance" aria-label={label}>
      <h4>
        {label}
        {instance.mounted ? '' : ' (unmounted)'}
      </h4>
      {instance.hooks.length === 0 ? (
        <p className="state-empty">No traced hooks.</p>
      ) : (
        <ul className="state-hook-list">
          {instance.hooks.map((hook) => (
            <HookRow key={hook.hook} hook={hook} />
          ))}
        </ul>
      )}
    </section>
  );
}

export function StatePanel() {
  const values = useSyncExternalStore(
    labValues.subscribe,
    labValues.getSnapshot,
    labValues.getSnapshot,
  );
  const resources = useSyncExternalStore(
    labResources.subscribe,
    labResources.getSnapshot,
    labResources.getSnapshot,
  );

  // Mounted first, then unmounted; the sort is stable, so each group keeps the
  // instance order the store recorded.
  const instances = [...values.instances].sort(
    (left, right) => Number(right.mounted) - Number(left.mounted),
  );
  const aliveResources = resources.resources.filter((resource) => resource.alive);

  return (
    <div className="state-panel">
      <div className="state-hooks">
        <h3>Hook values</h3>
        {instances.length === 0 ? (
          <p className="state-empty">No components yet.</p>
        ) : (
          instances.map((instance) => (
            <InstanceSection key={`${instance.comp}-${instance.instance}`} instance={instance} />
          ))
        )}
      </div>

      <div className="state-resources-wrap">
        <h3>Alive resources</h3>
        {aliveResources.length === 0 ? (
          <p className="state-empty">No alive resources.</p>
        ) : (
          <ul className="state-resources" aria-label="Alive resources">
            {aliveResources.map((resource) => {
              const leak = labResources.isLeak(resource);
              return (
                <li
                  key={resource.id}
                  className={leak ? 'state-resource state-leak' : 'state-resource'}
                >
                  <span className="state-resource-type">{resource.type}</span>{' '}
                  <span className="state-resource-label">{`"${resource.label}"`}</span>{' '}
                  <span className="state-resource-owner">owner {ownerText(resource)}</span>{' '}
                  <span className="state-resource-age">age {ageText(resource.startedAt)}</span>
                  {leak && <strong className="state-leak-text"> {leakText(resource)}</strong>}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
