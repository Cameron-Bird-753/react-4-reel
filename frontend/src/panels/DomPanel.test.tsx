import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { labResources, startTracking } from '../lab/resources';
import { Counter } from '../lessons/__fixtures__/counter';
import { ListDemo } from '../lessons/__fixtures__/list';
import { DemoLab } from './DemoLab';
import { DomPanel } from './DomPanel';

afterEach(() => {
  cleanup();
  for (const host of Array.from(document.querySelectorAll('.dom-test-host'))) {
    host.remove();
  }
});

function treeLabels(): string[] {
  return Array.from(
    document.querySelectorAll('.dom-tree .dom-tree-label'),
    (item) => item.textContent ?? '',
  );
}

function logLines(): string[] {
  return Array.from(
    document.querySelectorAll('.dom-log li'),
    (item) => item.textContent ?? '',
  );
}

async function openDomTab(): Promise<void> {
  fireEvent.click(await screen.findByRole('tab', { name: 'DOM' }));
  await waitFor(() => expect(document.querySelector('.dom-tree')).not.toBeNull());
}

it('shows the demo DOM as an indented tree', async () => {
  render(<DemoLab Demo={Counter} />);
  await screen.findByText('Count: 0');

  await openDomTab();

  expect(treeLabels()).toContain('div.demo-root');
  expect(treeLabels()).toContain('p');
  expect(treeLabels()).toContain('#text "Count:"');
  expect(treeLabels()).toContain('#text "0"');
  expect(treeLabels()).toContain('button');
  expect(treeLabels()).toContain('#text "Add one"');
  // Indented: the text node sits inside the paragraph.
  const paragraph = Array.from(document.querySelectorAll('.dom-tree li')).find(
    (item) => item.querySelector('.dom-tree-label')?.textContent === 'p',
  );
  const nested = Array.from(
    paragraph?.querySelectorAll('ul .dom-tree-label') ?? [],
    (item) => item.textContent ?? '',
  ).join(' ');
  expect(nested).toContain('"Count:"');
  expect(nested).toContain('"0"');
});

it('logs a timestamped changed text line when the counter changes', async () => {
  render(<DemoLab Demo={Counter} />);
  await screen.findByText('Count: 0');
  await openDomTab();

  fireEvent.click(screen.getByRole('button', { name: 'Add one' }));

  await waitFor(() =>
    expect(logLines().some((line) => /changed text "0" -> "1"/.test(line))).toBe(true),
  );
  expect(logLines().some((line) => /^\+\d+\.\d{2} s changed text/.test(line))).toBe(true);
});

it('logs added and removed when a list item appears and disappears', async () => {
  render(<DemoLab Demo={ListDemo} />);
  await screen.findByRole('button', { name: 'Add item' });
  await openDomTab();

  fireEvent.click(screen.getByRole('button', { name: 'Add item' }));
  await waitFor(() =>
    expect(logLines().some((line) => / added <li> "Tick 1"$/.test(line))).toBe(true),
  );

  fireEvent.click(screen.getByRole('button', { name: 'Remove last' }));
  await waitFor(() =>
    expect(logLines().some((line) => / removed <li> "Tick 1"$/.test(line))).toBe(true),
  );
  // The tree follows: the list item is gone.
  expect(treeLabels()).not.toContain('#text "Tick 1"');
});

it('adds no lines while paused and starts again after Resume', async () => {
  render(<DemoLab Demo={ListDemo} />);
  await screen.findByRole('button', { name: 'Add item' });
  await openDomTab();

  fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
  expect(screen.getByText(/Paused: no new lines/)).toBeTruthy();
  const before = logLines().length;

  fireEvent.click(screen.getByRole('button', { name: 'Add item' }));
  await screen.findByText('Tick 1');
  // Give the observer's microtask time to run; it must add nothing.
  await new Promise((resolve) => setTimeout(resolve, 30));
  expect(logLines()).toHaveLength(before);

  fireEvent.click(screen.getByRole('button', { name: 'Resume' }));
  fireEvent.click(screen.getByRole('button', { name: 'Add item' }));
  await waitFor(() =>
    expect(logLines().some((line) => / added <li> "Tick 2"$/.test(line))).toBe(true),
  );
});

it('Clear log empties the change log', async () => {
  render(<DemoLab Demo={ListDemo} />);
  await screen.findByRole('button', { name: 'Add item' });
  await openDomTab();

  fireEvent.click(screen.getByRole('button', { name: 'Add item' }));
  await waitFor(() => expect(logLines().length).toBeGreaterThan(0));

  fireEvent.click(screen.getByRole('button', { name: 'Clear log' }));

  await waitFor(() => expect(document.querySelector('.dom-log')).toBeNull());
  expect(screen.getByText('No changes yet.')).toBeTruthy();
});

it('flashes an added node for 600 ms and writes the word in the log', async () => {
  const host = document.createElement('div');
  host.className = 'dom-test-host';
  document.body.append(host);
  render(<DomPanel container={host} />);

  const added = document.createElement('p');
  added.textContent = 'hello';
  host.append(added);

  await waitFor(() => expect(added.classList.contains('dom-flash-added')).toBe(true));
  expect(logLines().some((line) => / added <p> "hello"$/.test(line))).toBe(true);

  // The class is removed after the 600 ms flash.
  await waitFor(() => expect(added.classList.contains('dom-flash-added')).toBe(false), {
    timeout: 2000,
  });
});

it('does not report its own flash timer as a demo resource', () => {
  const host = document.createElement('div');
  host.className = 'dom-test-host';
  const button = document.createElement('button');
  host.append(button);
  document.body.append(host);
  // A real browser can run the observer while the demo event is still being
  // handled; this fake delivers the record from inside the click handler.
  let deliver: MutationCallback = () => {};
  vi.stubGlobal(
    'MutationObserver',
    class {
      constructor(callback: MutationCallback) {
        deliver = callback;
      }
      observe() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    },
  );
  labResources.clear();
  const stop = startTracking(host);
  try {
    render(<DomPanel container={host} />);
    button.addEventListener('click', () => {
      const record = { type: 'attributes', target: button, attributeName: 'title' };
      deliver([record as unknown as MutationRecord], new MutationObserver(() => {}));
    });
    fireEvent.click(button);
    expect(button.classList.length).toBeGreaterThan(0);
    expect(labResources.getSnapshot().resources).toEqual([]);
  } finally {
    stop();
    vi.unstubAllGlobals();
  }
});
