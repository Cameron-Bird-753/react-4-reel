// Demo tests for lesson i06 (docs/architecture/lessons-m13-spec.md section i06
// Tests): the Good room shows the current user on every message; the
// outside-provider variant shows "Guest" for the one item rendered outside the
// provider; and the prop-drilling variant shows the user arriving after five
// forwarding components.
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import {
  goodChatThemeVariant,
  outsideProviderVariant,
  propDrillingVariant,
} from './variants';

afterEach(cleanup);

it('the Good chat shows the current user on every message', () => {
  render(<goodChatThemeVariant.Demo />);

  const list = screen.getByRole('list', { name: 'Messages in the room' });
  const items = within(list).getAllByRole('listitem');

  expect(items).toHaveLength(3);
  for (const item of items) {
    expect(item.textContent).toContain('You');
    expect(item.textContent).not.toContain('Guest');
  }
});

it('the outside-provider chat shows Guest for the item outside the provider', () => {
  render(<outsideProviderVariant.Demo />);

  const inside = screen.getByRole('list', { name: 'Inside the provider' });
  const insideItems = within(inside).getAllByRole('listitem');
  expect(insideItems).toHaveLength(2);
  for (const item of insideItems) {
    expect(item.textContent).toContain('You');
  }

  const outside = screen.getByRole('list', { name: 'Outside the provider' });
  const outsideItem = within(outside).getByRole('listitem');
  expect(outsideItem.textContent).toContain('Guest');
  expect(outsideItem.textContent).not.toContain('You');
});

it('the prop-drilling chat shows five forwarded props', () => {
  render(<propDrillingVariant.Demo />);

  const list = screen.getByRole('list', { name: 'Messages in the room' });
  const items = within(list).getAllByRole('listitem');

  expect(items).toHaveLength(3);
  for (const item of items) {
    expect(item.textContent).toContain('props passed through: 5');
  }
});
