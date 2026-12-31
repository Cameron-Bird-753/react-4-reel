// The five b13 variants in one place: the lesson page and the two Field Guide
// entries that show a demo reuse these Good and Bad components
// (docs/architecture/lesson-spec.md section 2; lessons-m7-spec.md section b13).
import type { Variant } from '../../../engine/types';
import goodSource from './CheckoutForm.good.tsx?raw';
import valueWithoutOnChangeSource from './value-without-onchange.bad.tsx?raw';
import undefinedToControlledSource from './undefined-to-controlled.bad.tsx?raw';
import getElementByIdSource from './getelementbyid-read.bad.tsx?raw';
import stringQuantitySource from './string-quantity.bad.tsx?raw';
import { CheckoutForm as GoodCheckoutForm } from './CheckoutForm.good';
import { ValueWithoutOnChange } from './value-without-onchange.bad';
import { UndefinedToControlled } from './undefined-to-controlled.bad';
import { GetElementByIdRead } from './getelementbyid-read.bad';
import { StringQuantity } from './string-quantity.bad';

export const goodCheckoutVariant: Variant = {
  id: 'good',
  label: 'controlled inputs',
  kind: 'good',
  summary:
    'Every input gets its value from state and reports each keystroke through onChange, so typing updates the form and submitting shows the order line. The component is rendered twice, and each order keeps its own name and quantity.',
  Demo: GoodCheckoutForm,
  source: goodSource,
  highlights: [
    {
      lines: [19, 22],
      note: 'the submit event: preventDefault stops the page reload, then the order line is built from the state',
    },
    {
      lines: [30, 42],
      note: 'controlled inputs: value comes from state and onChange writes every keystroke back',
    },
    {
      lines: [54, 55],
      note: 'the same component twice: each copy has its own state, so the two orders never mix',
    },
  ],
};

export const valueWithoutOnChangeVariant: Variant = {
  id: 'bad-value-without-onchange',
  label: 'value without onChange',
  kind: 'bad',
  summary:
    'The input is given value={name} but no onChange handler, so React resets every keystroke to the value it rendered. Typing changes nothing on screen and the Console warns that the field is read-only.',
  Demo: ValueWithoutOnChange,
  source: valueWithoutOnChangeSource,
  highlights: [
    {
      lines: [9, 9],
      note: 'the state the input should follow: "Scout" and never updated',
    },
    {
      lines: [14, 17],
      note: 'the bug: a value prop without an onChange handler, so the input can never write a new value',
    },
  ],
};

export const undefinedToControlledVariant: Variant = {
  id: 'bad-undefined-to-controlled',
  label: 'undefined becomes a string',
  kind: 'bad',
  summary:
    'State starts as undefined, so the input begins as an uncontrolled field with no value. The button makes the state a string, and React warns that the input changed from uncontrolled to controlled.',
  Demo: UndefinedToControlled,
  source: undefinedToControlledSource,
  highlights: [
    {
      lines: [10, 10],
      note: 'the state starts undefined: the first render has no value for the input',
    },
    {
      lines: [16, 18],
      note: 'the value prop is undefined on the first render and a string later',
    },
    {
      lines: [19, 21],
      note: 'the button switches the input from uncontrolled to controlled in one update',
    },
  ],
};

export const getElementByIdVariant: Variant = {
  id: 'bad-getelementbyid-read',
  label: 'read by getElementById',
  kind: 'bad',
  summary:
    'Both orders use the same input id, and the submit handler reads the value with document.getElementById. That call always returns the first matching input, so submitting Order B shows the name typed into Order A.',
  Demo: GetElementByIdRead,
  source: getElementByIdSource,
  highlights: [
    {
      lines: [19, 24],
      note: 'the bug: the submit handler reaches into the page by id instead of reading the state of this form',
    },
    {
      lines: [30, 32],
      note: 'both forms render an input with the same id, so the document has two elements with id "order-name"',
    },
    {
      lines: [44, 45],
      note: 'two orders, one id: the second form cannot read its own field',
    },
  ],
};

export const stringQuantityVariant: Variant = {
  id: 'bad-string-quantity',
  label: 'quantity stays a string',
  kind: 'bad',
  summary:
    'The quantity input always hands back text, and total = quantity + 1 appends "1" to that text instead of adding. A quantity of 2 shows "21" rather than 3.',
  Demo: StringQuantity,
  source: stringQuantitySource,
  highlights: [
    {
      lines: [9, 10],
      note: 'the bug: the value is a string, so + joins text instead of adding numbers',
    },
    {
      lines: [20, 21],
      note: 'onChange stores the raw string from the input, number field or not',
    },
    {
      lines: [24, 24],
      note: 'what the learner sees: "21" for a quantity of 2 plus one',
    },
  ],
};

export const b13Variants: Variant[] = [
  goodCheckoutVariant,
  valueWithoutOnChangeVariant,
  undefinedToControlledVariant,
  getElementByIdVariant,
  stringQuantityVariant,
];
