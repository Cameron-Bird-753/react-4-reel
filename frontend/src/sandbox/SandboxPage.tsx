// Placeholder so the route and the shell can be built first; the real page
// replaces it in the next step of the task.
export function SandboxPage({ starterId }: { starterId?: string }) {
  return (
    <section>
      <h1>Sandbox</h1>
      <p>{starterId}</p>
    </section>
  );
}
