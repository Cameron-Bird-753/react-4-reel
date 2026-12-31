// Lesson a07, Bad variant "optimistic no rollback": a hand-made optimistic
// update (docs/architecture/lessons-m16-spec.md section 0 and section a07;
// docs/architecture/lesson-spec.md sections 2 and 5). The handler writes the
// new name into state as soon as the form is submitted, before the server has
// answered, and the catch block forgets to put the old name back. When the
// request fails, the screen keeps the name that was never saved. Typed
// TypeScript: typed state and events, no `any`.
import type { SubmitEvent } from 'react';
import { useState } from '@lab/react';
import { fakeApi } from '../../../lab/services';

type WidgetName = { name: string };

const WIDGET_NAME = 'Ops grid';
const SETTINGS_PATH = '/dashboard/settings/widget-name';

export function OptimisticNoRollback() {
  const [name, setName] = useState(WIDGET_NAME);
  const [draftName, setDraftName] = useState(WIDGET_NAME);
  const [rejectSave, setRejectSave] = useState(false);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'failed'>(
    'idle',
  );

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextName =
      String(new FormData(event.currentTarget).get('widgetName') ?? '').trim() ||
      WIDGET_NAME;

    // The optimistic update: show the new name before the server answers.
    setName(nextName);
    setStatus('saving');

    const fixture: WidgetName = { name: nextName };
    try {
      const saved = await fakeApi(
        SETTINGS_PATH,
        { failRate: rejectSave ? 1 : 0 },
        { [SETTINGS_PATH]: fixture },
      );
      setName(saved.name);
      setStatus('saved');
    } catch {
      // The bug: nothing puts the last saved name back, so the wrong name
      // stays on screen even though the server rejected it.
      setStatus('failed');
    }
  }

  return (
    <div>
      <h3>Ops Dashboard settings: a name that never rolls back</h3>
      <p>
        The name changes before the server answers, which is the optimistic
        part. Switch on &quot;Server rejects the save&quot; and save: the
        request fails and the error appears, but the name stays wrong, because
        the catch block never restores the last saved name.
      </p>

      <p>{`Widget name: ${name}`}</p>

      <label>
        <input
          type="checkbox"
          checked={rejectSave}
          onChange={(event) => setRejectSave(event.currentTarget.checked)}
        />
        Server rejects the save
      </label>

      <form onSubmit={handleSubmit}>
        <label>
          New widget name
          <input
            name="widgetName"
            value={draftName}
            onChange={(event) => setDraftName(event.currentTarget.value)}
          />
        </label>
        <button type="submit">Save name</button>
      </form>

      {status === 'saved' ? <p>{`Saved as "${name}".`}</p> : null}
      {status === 'failed' ? (
        <p role="alert">
          {`The server rejected "${name}", but the name was not rolled back.`}
        </p>
      ) : null}
    </div>
  );
}
