// Lesson a07, Bad variant "double submit": a form without a pending state
// (docs/architecture/lessons-m16-spec.md section 0 and section a07;
// docs/architecture/lesson-spec.md sections 2 and 5). The submit handler is
// async, but the button never disables while the request is pending, so two
// fast clicks start two saves. The demo counts the requests it started so the
// learner can see the duplicate. Typed TypeScript: typed state and events, no
// `any`.
import type { SubmitEvent } from 'react';
import { useState } from '@lab/react';
import { fakeApi } from '../../../lab/services';

type WidgetName = { name: string };

const WIDGET_NAME = 'Ops grid';
const SETTINGS_PATH = '/dashboard/settings/widget-name';

export function DoubleSubmit() {
  const [name, setName] = useState(WIDGET_NAME);
  const [draftName, setDraftName] = useState(WIDGET_NAME);
  const [requests, setRequests] = useState(0);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextName =
      String(new FormData(event.currentTarget).get('widgetName') ?? '').trim() ||
      WIDGET_NAME;

    // The bug: no pending state guards the button, so every click starts the
    // request again, including clicks made while the first one is in flight.
    setRequests((count) => count + 1);

    const fixture: WidgetName = { name: nextName };
    const saved = await fakeApi(
      SETTINGS_PATH,
      { failRate: 0 },
      { [SETTINGS_PATH]: fixture },
    );
    setName(saved.name);
  }

  return (
    <div>
      <h3>Ops Dashboard settings: two saves from one click</h3>
      <p>
        Click &quot;Save name&quot; twice quickly. Nothing on the form says the
        first save is still running, so the second click starts a second
        request. The counter below shows both requests; the State &amp; leaks tab
        lists both while they are pending.
      </p>

      <p>{`Widget name: ${name}`}</p>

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

      <p>{`Requests sent: ${requests}`}</p>
      {requests > 1 ? (
        <p>
          Two clicks sent two requests for the same name. A pending state on the
          submit button would have disabled it after the first click.
        </p>
      ) : null}
    </div>
  );
}
