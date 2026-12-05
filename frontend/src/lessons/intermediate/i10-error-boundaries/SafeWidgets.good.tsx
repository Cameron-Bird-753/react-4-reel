// Lesson i10, Good variant: every chat widget sits in its own error boundary
// (docs/architecture/lessons-m14-spec.md section i10). Breaking one widget
// shows a fallback with a "Try again" reset while the other widgets keep
// working. An error thrown in a click handler is caught by the handler's own
// try/catch and shown, because a boundary cannot see event-handler errors.
import { Component, Fragment, useState } from '@lab/react';
import type { ReactNode } from 'react';

type BoundaryProps = { children?: ReactNode };
type BoundaryState = { message: string; attempt: number };

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

// type needed by the strict checker: an error boundary is a class with props
// and state, and getDerivedStateFromError receives the thrown value as unknown.
class WidgetBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { message: '', attempt: 0 };

  static getDerivedStateFromError(error: unknown): Partial<BoundaryState> {
    return { message: messageOf(error) };
  }

  tryAgain = () => {
    // A new attempt key remounts the children, so the broken widget starts
    // again with fresh state instead of throwing on its next render.
    this.setState((state) => ({ message: '', attempt: state.attempt + 1 }));
  };

  render() {
    if (this.state.message !== '') {
      return (
        <section role="alert">
          <h4>This widget stopped</h4>
          <p>{this.state.message}</p>
          <p>The rest of the chat keeps working.</p>
          <button type="button" onClick={this.tryAgain}>
            Try again
          </button>
        </section>
      );
    }

    return <Fragment key={this.state.attempt}>{this.props.children}</Fragment>;
  }
}

function RoomHeader() {
  const [sent, setSent] = useState(0);

  return (
    <section>
      <h4>Room: the north wall</h4>
      <p>Messages sent: {sent}</p>
      <button type="button" onClick={() => setSent((count) => count + 1)}>
        Send a message
      </button>
    </section>
  );
}

function FragileReactions() {
  const [broken, setBroken] = useState(false);

  if (broken) {
    throw new Error('The reactions widget could not read the room.');
  }

  return (
    <section>
      <h4>Reactions</h4>
      <p>Reactions: 3 thumbs up.</p>
      <button type="button" onClick={() => setBroken(true)}>
        Break the reactions widget
      </button>
    </section>
  );
}

function readMessage(draft: string): string {
  const text = draft.trim();
  if (text === '') {
    throw new Error('The message is empty.');
  }
  return text;
}

function Composer() {
  const [status, setStatus] = useState('Nothing sent yet.');

  function send() {
    try {
      // bad on purpose only inside this demo: the draft is empty, so
      // readMessage throws, and the try/catch below keeps the error local.
      setStatus(`Sent: ${readMessage('   ')}`);
    } catch (error) {
      setStatus(`Caught in the click handler: ${messageOf(error)}`);
    }
  }

  return (
    <section>
      <h4>Composer</h4>
      <p>{status}</p>
      <button type="button" onClick={send}>
        Send an empty message
      </button>
      <p>A click is not a render, so the handler's try/catch is the only net.</p>
    </section>
  );
}

export function SafeWidgets() {
  return (
    <div>
      <h3>One widget breaks, the rest keep working</h3>
      <p>
        Each widget below has its own error boundary. Break the reactions
        widget: only that widget shows the fallback, and Try again brings it
        back. The composer catches the error its click handler throws.
      </p>
      <WidgetBoundary>
        <RoomHeader />
      </WidgetBoundary>
      <WidgetBoundary>
        <FragileReactions />
      </WidgetBoundary>
      <WidgetBoundary>
        <Composer />
      </WidgetBoundary>
    </div>
  );
}
