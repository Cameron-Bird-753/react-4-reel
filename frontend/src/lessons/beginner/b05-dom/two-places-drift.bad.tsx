// Lesson b05, Bad variant: the same scoreboard with two separate copies of the
// number. Each button updates its own copy by hand, so the badge and the big
// number drift apart (docs/architecture/lesson-spec.md section 5).
// Demo files stay plain JavaScript inside a .tsx file: only the annotations the
// strict checker requires are present, each marked with a comment.
import { useEffect, useRef } from '@lab/react';

export function TwoPlacesDrift() {
  // type needed by the strict checker: the ref must be an HTMLDivElement
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) {
      return;
    }

    // Two copies of the same number, each updated by its own code path.
    let badgeCount = 0;
    let bigCount = 0;

    const scoreboard = document.createElement('div');
    const badge = document.createElement('p');
    badge.className = 'counter-badge';
    const big = document.createElement('output');
    big.className = 'counter-big';
    big.setAttribute('aria-label', 'Big number');

    function paintBadge() {
      badge.textContent = `Count: ${badgeCount}`;
    }

    function paintBig() {
      big.textContent = `${bigCount}`;
    }

    const buttons = document.createElement('div');

    const plus = document.createElement('button');
    plus.type = 'button';
    plus.textContent = '+1';
    plus.addEventListener('click', () => {
      // +1 is the only button that remembers to write both copies.
      badgeCount += 1;
      bigCount += 1;
      paintBadge();
      paintBig();
    });

    const minus = document.createElement('button');
    minus.type = 'button';
    minus.textContent = '-1';
    minus.addEventListener('click', () => {
      bigCount -= 1;
      paintBig();
      // bad: the badge copy is not told about the change
    });

    const reset = document.createElement('button');
    reset.type = 'button';
    reset.textContent = 'Reset';
    reset.addEventListener('click', () => {
      badgeCount = 0;
      paintBadge();
      // bad: the big number copy is not reset
    });

    buttons.append(plus, minus, reset);
    scoreboard.append(badge, big, buttons);
    host.append(scoreboard);
    paintBadge();
    paintBig();

    return () => {
      // The effect stops what it started; the bug itself is the split copy.
      host.replaceChildren();
    };
  }, []);

  return <div ref={hostRef} />;
}
