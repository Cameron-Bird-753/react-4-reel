// Lesson b05, Good variant: the counter is built with plain DOM calls inside a
// container the demo owns through a ref. One variable `count` and one paint()
// write both places that show it, so the badge and the big number can never
// disagree (docs/architecture/curriculum.md, beginner track, lab clock;
// docs/architecture/lesson-spec.md sections 2 and 5). The list below uses one
// listener on the `ul` to show bubbling and event delegation.
// Demo files stay plain JavaScript inside a .tsx file: only the annotations the
// strict checker requires are present, each marked with a comment.
import { useEffect, useRef } from '@lab/react';

export function VanillaCounter() {
  // type needed by the strict checker: the ref must be an HTMLDivElement
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) {
      return;
    }

    // The one number both displays read from.
    let count = 0;

    const scoreboard = document.createElement('div');
    const badge = document.createElement('p');
    badge.className = 'counter-badge';
    const big = document.createElement('output');
    big.className = 'counter-big';
    big.setAttribute('aria-label', 'Big number');

    // The only place that writes the number to the page.
    function paint() {
      badge.textContent = `Count: ${count}`;
      big.textContent = `${count}`;
    }

    const buttons = document.createElement('div');
    const changes = [
      { label: '+1', change: 1, reset: false },
      { label: '-1', change: -1, reset: false },
      { label: 'Reset', change: 0, reset: true },
    ];
    for (const item of changes) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = item.label;
      button.addEventListener('click', () => {
        count = item.reset ? 0 : count + item.change;
        paint();
      });
      buttons.append(button);
    }

    scoreboard.append(badge, big, buttons);

    const listHeading = document.createElement('h4');
    listHeading.textContent = 'Bubbling: one listener on the list';
    const list = document.createElement('ul');
    for (const label of ['Tea', 'Bread', 'Jam']) {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      item.append(button);
      list.append(item);
    }

    const log = document.createElement('p');
    log.className = 'delegation-log';
    log.setAttribute('aria-label', 'Delegation log');
    log.textContent = 'Click a label to see the event travel.';

    // type needed by the strict checker: a named listener needs its event type
    function onListClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof HTMLButtonElement)) {
        return;
      }
      const current = event.currentTarget;
      const currentTag = current instanceof HTMLElement ? current.tagName : 'unknown';
      log.textContent = `Clicked ${target.textContent}: target ${target.tagName}, currentTarget ${currentTag}`;
    }
    // One listener on the parent; the click on a button bubbles up to it.
    list.addEventListener('click', onListClick);

    host.append(scoreboard, listHeading, list, log);
    paint();

    return () => {
      // Undo what the effect started: drop the listener and every node it made,
      // so React still owns only the empty container (lesson b18 pattern).
      list.removeEventListener('click', onListClick);
      host.replaceChildren();
    };
  }, []);

  return <div ref={hostRef} />;
}
