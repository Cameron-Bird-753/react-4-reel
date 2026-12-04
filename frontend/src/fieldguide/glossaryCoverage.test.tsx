// Glossary coverage: docs/architecture/engine-spec.md section 11. Every
// technical term marked with <Term> in lesson Technical sections must have a
// glossary entry; the glossary itself stays empty until the content tasks, so
// this passes while the registry is empty and fails as soon as one is missing.

import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { lessons } from '../lessons';
import { conceptCards } from './concepts';
import { Term } from './Term';

afterEach(cleanup);

// The <Term> ids rendered into `container` that have no glossary entry.
function missingTermIds(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll('[data-term]'))
    .filter((element) => element.getAttribute('data-term-missing') === 'true')
    .map((element) => element.getAttribute('data-term') ?? '');
}

it('passes for every registered lesson Technical section', () => {
  for (const lesson of lessons) {
    const { container } = render(<lesson.Technical />);
    expect(missingTermIds(container)).toEqual([]);
    cleanup();
  }
});

it('passes for every registered concept card Technical section', () => {
  for (const card of conceptCards) {
    const Technical = card.Technical;
    const { container } = render(<Technical />);
    expect(missingTermIds(container)).toEqual([]);
    cleanup();
  }
});

it('reports a fixture Term whose id has no glossary entry', () => {
  const { container } = render(<Term id="not-registered">not registered</Term>);

  expect(missingTermIds(container)).toEqual(['not-registered']);
});
