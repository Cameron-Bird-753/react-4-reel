// Lesson a07, Good variant: a settings form built with React 19 actions
// (docs/architecture/lessons-m16-spec.md section 0 and section a07;
// docs/architecture/lesson-spec.md sections 2 and 5). The form uses a form
// action: <form action={formAction}> where formAction comes from
// useActionState, so the action receives the FormData and returns the result
// or the error. useFormStatus in the submit button disables it while the
// action is pending, and useOptimistic shows the new widget name at once and
// drops it again when the server rejects the save (the rollback). Typed
// TypeScript: typed props and action state, no `any`.
import { useActionState, useOptimistic, useState } from '@lab/react';
import { useFormStatus } from 'react-dom';
import { fakeApi } from '../../../lab/services';

type WidgetName = { name: string };

// The result the action returns: the committed name stays visible, and the
// error is shown next to the form when the server rejects the change.
type SaveResult = {
  name: string;
  status: 'idle' | 'saved' | 'rejected';
  error: string | null;
};

const WIDGET_NAME = 'Ops grid';
const SETTINGS_PATH = '/dashboard/settings/widget-name';
const STARTING_RESULT: SaveResult = {
  name: WIDGET_NAME,
  status: 'idle',
  error: null,
};

// useFormStatus reads the pending state of the closest <form> above it, so it
// lives in a child of the form and not in the component that renders the form.
function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending}>
      {pending ? 'Saving...' : 'Save name'}
    </button>
  );
}

export function SettingsForm() {
  const [rejectSave, setRejectSave] = useState(false);
  const [draftName, setDraftName] = useState(WIDGET_NAME);
  const [result, formAction] = useActionState(saveName, STARTING_RESULT);
  // The optimistic name is shown while the action runs. When the action
  // settles without a committed name, React throws the optimistic value away
  // and the screen shows the last saved name again.
  const [optimisticName, setOptimisticName] = useOptimistic(result.name);

  async function saveName(
    previous: SaveResult,
    formData: FormData,
  ): Promise<SaveResult> {
    const name = String(formData.get('widgetName') ?? '').trim() || WIDGET_NAME;
    setOptimisticName(name);

    const fixture: WidgetName = { name };
    try {
      const saved = await fakeApi(
        SETTINGS_PATH,
        { failRate: rejectSave ? 1 : 0 },
        { [SETTINGS_PATH]: fixture },
      );
      return { name: saved.name, status: 'saved', error: null };
    } catch {
      return {
        name: previous.name,
        status: 'rejected',
        error: `The server rejected "${name}", so the optimistic name rolled back to "${previous.name}".`,
      };
    }
  }

  return (
    <div>
      <h3>Ops Dashboard settings: a name that rolls back</h3>
      <p>
        The widget name changes the moment you save, before the server has
        answered. When the server rejects the save, the name goes back to the
        saved one and the form shows the error. The button disables itself while
        the request is pending, so one save waits for the previous one.
      </p>

      <p>{`Widget name: ${optimisticName}`}</p>

      <label>
        <input
          type="checkbox"
          checked={rejectSave}
          onChange={(event) => setRejectSave(event.currentTarget.checked)}
        />
        Server rejects the save
      </label>

      <form action={formAction}>
        <label>
          New widget name
          <input
            name="widgetName"
            value={draftName}
            onChange={(event) => setDraftName(event.currentTarget.value)}
          />
        </label>
        <SubmitButton />
      </form>

      {result.status === 'saved' ? (
        <p>{`Saved as "${result.name}".`}</p>
      ) : null}
      {result.error !== null ? <p role="alert">{result.error}</p> : null}
    </div>
  );
}
