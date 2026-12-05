// The order and the type notes lesson r03 reads (docs/architecture/
// lessons-m8-spec.md section r03): an order that arrives without a customer,
// and the one-line notes the Good demo shows in its "Read the types" panel.
// The notes are data; the panel renders them beside the typed order.

export type Order = {
  id: string;
  product: string;
  quantity: number;
  // The customer is optional in the type, so every read must handle "not there".
  customer?: string;
};

export const ORDER: Order = {
  id: 'A-1042',
  product: 'Desk lamp',
  quantity: 2,
};

export type TypeNote = {
  // The type as it is written in the panel, shown in a code font.
  syntax: string;
  title: string;
  // One plain sentence: what the type guarantees, or what it lets through.
  oneLine: string;
};

export const TYPE_NOTES: readonly TypeNote[] = [
  {
    syntax: "type Status = 'idle' | 'loading' | 'error' | 'done'",
    title: 'Union type',
    oneLine:
      'Only these four words are accepted, so a status cannot be a fifth value or a typo.',
  },
  {
    syntax:
      'type OrderPanelProps = { order: Order; status: Status; onCustomerChange: (name: string) => void }',
    title: 'Typed props',
    oneLine:
      'The component contract: which props it needs, and the type of each one, so a wrong prop is caught at the call.',
  },
  {
    syntax: 'ChangeEvent<HTMLInputElement>',
    title: 'Event type',
    oneLine:
      'The event from a text input; event.target.value is typed as a string, because an input always gives text.',
  },
  {
    syntax: 'List<T>',
    title: 'Generic',
    oneLine:
      'One list component for any item type: T is a placeholder that the call fills in, here with Order.',
  },
];
