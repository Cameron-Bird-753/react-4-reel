import { useState } from 'react';
import { useState as labUseState } from '@lab/react';
import { expect, it } from 'vitest';

it('re-exports the same hook function as react', () => {
  expect(labUseState).toBe(useState);
});
