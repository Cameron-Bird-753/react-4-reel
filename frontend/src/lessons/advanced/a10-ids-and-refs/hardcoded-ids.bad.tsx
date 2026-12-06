// Lesson a10, Bad variant: two widget copies share the id "name"
// (docs/architecture/lessons-m16-spec.md section 0 and section a10). The field
// is a component rendered twice, and its label, input and hint all use the
// same hard-coded string. A document has one element per id, so the second
// label's htmlFor="name" points at the first input. Clicking it jumps focus to
// the wrong copy, and the second input has no label of its own.
//
// Typed TypeScript: typed props, no `any`.
type WidgetCopyProps = {
  copy: string;
};

function WidgetCopy({ copy }: WidgetCopyProps) {
  return (
    <div
      style={{
        border: '1px solid #888',
        borderRadius: '0.375rem',
        padding: '0.5rem',
        marginBottom: '0.5rem',
      }}
    >
      <h4 style={{ margin: '0 0 0.25rem' }}>Widget {copy}</h4>
      {/* The bug: the same id in every copy of this component. */}
      <label htmlFor="name">Name</label>
      <input id="name" defaultValue={`Widget ${copy}`} />
      <p id="name-hint">The name shown in the dashboard header.</p>
    </div>
  );
}

export function HardcodedIds() {
  return (
    <div>
      <h3>Ops Dashboard: two widgets that share one id</h3>
      <p>
        Both widget copies use id=&quot;name&quot; for their input. Click the
        second copy&apos;s &quot;Name&quot; label: focus jumps to the first
        copy&apos;s input, because a document keeps only the first element for a
        duplicated id.
      </p>

      <WidgetCopy copy="A" />
      <WidgetCopy copy="B" />

      <p>
        Wrong result: the second label focuses the first input, and the second
        input is not associated with a label of its own in the accessibility
        tree.
      </p>
    </div>
  );
}
