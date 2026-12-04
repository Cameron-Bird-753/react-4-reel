// In-page jump for the lesson page. `#/lesson/...` is the hash route, so a
// plain fragment link would leave the route; the link keeps its href for
// semantics but the click only scrolls.
import type { MouseEvent } from 'react';

export function jumpToSection(id: string) {
  return (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  };
}
