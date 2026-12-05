// The two r03 variants in one place (docs/architecture/lesson-spec.md section
// 2 and docs/architecture/lessons-m8-spec.md section r03).
import type { Variant } from '../../../engine/types';
import goodSource from './TypedOrder.good.tsx?raw';
import badSource from './types-that-lie.bad.tsx?raw';
import { TypedOrder } from './TypedOrder.good';
import { TypesThatLie } from './types-that-lie.bad';

export const goodTypedOrderVariant: Variant = {
  id: 'good',
  label: 'typed order',
  kind: 'good',
  summary:
    'An order panel whose types say what it expects: a status union, typed props, an input event type and a generic list. The order has no customer, so the panel shows a message instead of reading a value that is not there.',
  Demo: TypedOrder,
  source: goodSource,
  highlights: [
    {
      lines: [13, 20],
      note: 'the status union and the typed props: four allowed statuses, and a contract for every prop',
    },
    {
      lines: [28, 36],
      note: 'the generic List<T>: one list component whose item type is filled in at the call',
    },
    {
      lines: [39, 41],
      note: 'the input event is typed ChangeEvent<HTMLInputElement>, so event.target.value is a string',
    },
    {
      lines: [57, 57],
      note: 'the optional customer is handled with a message, not asserted as present',
    },
  ],
};

export const typesThatLieVariant: Variant = {
  id: 'bad-types-that-lie',
  label: 'types that lie',
  kind: 'bad',
  summary:
    'The same order typed with promises the data does not keep: an as Order assertion, a ! on the missing customer, and a parameter typed any. The type check is happy, and rendering the panel throws inside its own error boundary, which shows "Cannot read properties of undefined".',
  Demo: TypesThatLie,
  source: badSource,
  highlights: [
    {
      lines: [21, 30],
      note: 'as Order, the ! on the customer and the any-valued parameter: three places where the checker was told to trust the data',
    },
    {
      lines: [32, 53],
      note: 'the error boundary inside the demo file catches the thrown error and shows its message',
    },
    {
      lines: [61, 61],
      note: 'the line that throws at runtime: customer! promised a string, and the data has no customer',
    },
    {
      lines: [79, 100],
      note: 'the three promises listed beside the boundary: the type check stays green while the panel crashes',
    },
  ],
};

export const r03Variants: Variant[] = [goodTypedOrderVariant, typesThatLieVariant];
