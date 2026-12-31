// DOM panel: watches the demo container and shows the real DOM changing
// (docs/architecture/engine-spec.md section 9).
//
// A `MutationObserver` (child list, attributes, character data, subtree) turns
// every batch into log lines and a fresh indented tree. Nodes in the latest
// batch flash for 600 ms: added ones green, changed ones amber. A removed node
// is gone, so only its log line keeps the red "removed" word. Text is never the
// only clue: every line says added, removed or changed, and the pause state is
// written next to the buttons.

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { runUntracked } from '../lab/resources';

const FLASH_MS = 600;
const SHORT_TEXT_MAX = 40;
const LOG_LIMIT = 200;

// The classes the panel adds to demo nodes for the 600 ms flash. The tree
// label drops them again, so the flash never shows up as a "real" class.
const FLASH_ADDED = 'dom-flash-added';
const FLASH_CHANGED = 'dom-flash-changed';

export type DomPanelProps = {
  // The demo container (`div.demo-canvas` in DemoLab); null before the first
  // render has attached its ref.
  container: HTMLElement | null;
};

export type DomTreeNode = {
  key: string;
  label: string;
  children: DomTreeNode[];
};

type LogWord = 'added' | 'removed' | 'changed';

type LogEntry = {
  id: number;
  timeMs: number;
  word: LogWord;
  detail: string;
};

function nowMs(): number {
  return typeof performance === 'undefined' ? Date.now() : performance.now();
}

function formatTime(ms: number): string {
  return `+${(ms / 1000).toFixed(2)} s`;
}

// Collapse whitespace and cut long text to a readable preview.
function shortText(text: string): string {
  const collapsed = text.replace(/\s+/g, ' ').trim();
  if (collapsed.length <= SHORT_TEXT_MAX) {
    return collapsed;
  }
  return `${collapsed.slice(0, SHORT_TEXT_MAX - 1)}…`;
}

function quote(text: string): string {
  return JSON.stringify(shortText(text));
}

function elementLabel(element: Element): string {
  const tag = element.tagName.toLowerCase();
  const id = element.id ? `#${element.id}` : '';
  const classes = Array.from(element.classList)
    .filter((name) => !name.startsWith('dom-flash-'))
    .map((name) => `.${name}`)
    .join('');
  return `${tag}${id}${classes}`;
}

function textNodeLabel(node: Node): string {
  return `#text ${quote(node.textContent ?? '')}`;
}

// A compact one-line description for the log: `<li> "Tick 3"`.
function logNodeLabel(node: Node): string {
  if (node.nodeType === 3) {
    return textNodeLabel(node);
  }
  const element = node as Element;
  const tag = element.tagName.toLowerCase();
  const text = shortText(element.textContent ?? '');
  return text ? `<${tag}> ${JSON.stringify(text)}` : `<${tag}>`;
}

function buildTree(parent: Node, path: string): DomTreeNode[] {
  const nodes: DomTreeNode[] = [];
  let index = 0;
  for (const child of Array.from(parent.childNodes)) {
    if (child.nodeType === 3) {
      const text = shortText(child.textContent ?? '');
      if (!text) {
        continue;
      }
      nodes.push({ key: `${path}.t${index}`, label: textNodeLabel(child), children: [] });
      index += 1;
      continue;
    }
    if (child.nodeType !== 1) {
      continue;
    }
    const element = child as Element;
    nodes.push({
      key: `${path}.${index}`,
      label: elementLabel(element),
      children: buildTree(element, `${path}.${index}`),
    });
    index += 1;
  }
  return nodes;
}

function renderTree(nodes: DomTreeNode[]): ReactNode {
  return nodes.map((node) => (
    <li key={node.key}>
      <span className="dom-tree-label">{node.label}</span>
      {node.children.length > 0 && <ul>{renderTree(node.children)}</ul>}
    </li>
  ));
}

export function DomPanel({ container }: DomPanelProps) {
  const [tree, setTree] = useState<DomTreeNode[]>([]);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(paused);
  const startedAtRef = useRef(0);
  const entryIdRef = useRef(0);
  const flashTimersRef = useRef<number[]>([]);
  pausedRef.current = paused;

  useEffect(() => {
    if (!container) {
      setTree([]);
      return undefined;
    }

    startedAtRef.current = nowMs();
    setTree(buildTree(container, 'root'));

    function flashNode(node: Element, className: string, observer: MutationObserver): void {
      node.classList.add(className);
      // Untracked: the panel's own timer is not a demo resource.
      const timer = runUntracked(() =>
        window.setTimeout(() => {
          node.classList.remove(className);
          // Drop the mutation record our own class removal just queued.
          observer.takeRecords();
        }, FLASH_MS),
      );
      flashTimersRef.current.push(timer);
    }

    const observer = new MutationObserver((records) => {
      // Paused: consume the records and add nothing (no lines, no tree update).
      if (pausedRef.current) {
        return;
      }

      const timeMs = nowMs() - startedAtRef.current;
      const batch: LogEntry[] = [];
      const addedElements: Element[] = [];
      const changedElements: Element[] = [];

      const addEntry = (word: LogWord, detail: string) => {
        entryIdRef.current += 1;
        batch.push({ id: entryIdRef.current, timeMs, word, detail });
      };

      for (const record of records) {
        if (record.type === 'childList') {
          for (const node of Array.from(record.addedNodes)) {
            if (node.nodeType === 1) {
              addEntry('added', logNodeLabel(node));
              addedElements.push(node as Element);
            } else if (node.nodeType === 3 && shortText(node.textContent ?? '')) {
              addEntry('added', textNodeLabel(node));
            }
          }
          for (const node of Array.from(record.removedNodes)) {
            if (node.nodeType === 1) {
              addEntry('removed', logNodeLabel(node));
            } else if (node.nodeType === 3 && shortText(node.textContent ?? '')) {
              addEntry('removed', textNodeLabel(node));
            }
          }
        } else if (record.type === 'characterData') {
          const target = record.target;
          addEntry(
            'changed',
            `text ${quote(record.oldValue ?? '')} -> ${quote(target.textContent ?? '')}`,
          );
          const parent = target.parentElement;
          if (parent) {
            changedElements.push(parent);
          }
        } else if (record.type === 'attributes') {
          addEntry('changed', `attribute ${record.attributeName ?? ''}`);
          if (record.target.nodeType === 1) {
            changedElements.push(record.target as Element);
          }
        }
      }

      // Flash the nodes that are still in the DOM. A removed node cannot be
      // flashed; its log line carries the red "removed" word instead.
      for (const node of new Set(addedElements)) {
        flashNode(node, FLASH_ADDED, observer);
      }
      for (const node of new Set(changedElements)) {
        if (!node.classList.contains(FLASH_ADDED)) {
          flashNode(node, FLASH_CHANGED, observer);
        }
      }
      // The class changes above are ours, not the demo's; forget their records.
      observer.takeRecords();

      setTree(buildTree(container, 'root'));
      if (batch.length > 0) {
        setEntries((previous) => {
          const next = [...previous, ...batch];
          return next.length > LOG_LIMIT ? next.slice(next.length - LOG_LIMIT) : next;
        });
      }
    });

    observer.observe(container, {
      childList: true,
      attributes: true,
      attributeOldValue: true,
      characterData: true,
      characterDataOldValue: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();
      for (const timer of flashTimersRef.current) {
        window.clearTimeout(timer);
      }
      flashTimersRef.current = [];
    };
  }, [container]);

  function clearLog() {
    setEntries([]);
  }

  return (
    <div className="dom-panel">
      <div className="dom-actions">
        <button type="button" aria-pressed={paused} onClick={() => setPaused((value) => !value)}>
          {paused ? 'Resume' : 'Pause'}
        </button>
        <button type="button" onClick={clearLog}>
          Clear log
        </button>
        <span className="dom-status">{paused ? 'Paused: no new lines' : 'Watching for changes'}</span>
      </div>

      <div className="dom-scroll">
        <div className="dom-tree-wrap">
          <h3>Current DOM</h3>
          {tree.length === 0 ? (
            <p className="dom-empty">No demo DOM yet.</p>
          ) : (
            <ul className="dom-tree" aria-label="Demo DOM tree">
              {renderTree(tree)}
            </ul>
          )}
        </div>

        <div className="dom-log-wrap">
          <h3>Change log</h3>
          {entries.length === 0 ? (
            <p className="dom-empty">No changes yet.</p>
          ) : (
            <ol className="dom-log" aria-label="DOM change log">
              {entries.map((entry) => (
                <li key={entry.id} className={`dom-log-entry dom-log-${entry.word}`}>
                  {`${formatTime(entry.timeMs)} ${entry.word} ${entry.detail}`}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
