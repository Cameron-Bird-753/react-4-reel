// In-page jump for the lesson page. `#/lesson/...` is the hash route, so a
// plain fragment link would leave the route; the link keeps its href for
// semantics but the click only scrolls.
import type { MouseEvent } from 'react';

export function jumpToSection(id: string) {
  return (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const target = document.getElementById(id);
    // A closed section ("Watch it") opens when the reader asks for it.
    if (target instanceof HTMLDetailsElement) {
      target.open = true;
    }
    target?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  };
}
