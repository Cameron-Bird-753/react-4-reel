// Lesson i10, Bad variant 2: the widget sits inside an error boundary, but the
// error is thrown in an onClick handler. React only unwinds render (and
// lifecycle) errors to a boundary, so the fallback stays empty and the error
// reaches the browser's window. The demo adds a window error listener in an
// effect to show that message and to keep the test run quiet
// (docs/architecture/lessons-m14-spec.md section i10).
import { Component, useEffect, useState } from '@lab/react';
import type { ReactNode } from 'react';

type BoundaryProps = { children?: ReactNode };
type BoundaryState = { message: string };

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

// type needed by the strict checker: an error boundary is a class with props
// and state, and getDerivedStateFromError receives the thrown value as unknown.
class HandlerBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { message: '' };

  static getDerivedStateFromError(error: unknown): Partial<BoundaryState> {
    return { message: messageOf(error) };
  }

  render() {
    if (this.state.message !== '') {
      return (
        <section role="alert">
          <h4>The boundary caught it</h4>
          <p>{this.state.message}</p>
        </section>
      );
    }

    return this.props.children;
  }
}

function SendWidget() {
  function send() {
    // bad: the error is thrown after the render, inside the click handler.
    throw new Error('The message could not be sent.');
  }

  return (
    <section>
      <h4>Composer</h4>
      <p>This widget is inside the error boundary. Send the message and watch.</p>
      <button type="button" onClick={send}>
        Send the message
      </button>
    </section>
  );
}

export function BoundaryMissesHandler() {
  const [reached, setReached] = useState('');

  useEffect(() => {
    function onWindowError(event: ErrorEvent) {
      // The demo reports the error itself; preventDefault keeps the browser
      // (and jsdom in the tests) from printing it as an uncaught error.
      event.preventDefault();
      setReached(
        event.error instanceof Error ? event.error.message : event.message,
      );
    }

    window.addEventListener('error', onWindowError);
    return () => window.removeEventListener('error', onWindowError);
  }, []);

  return (
    <div>
      <h3>A click-handler error never reaches the boundary</h3>
      <p>
        The composer below is wrapped in an error boundary. Click Send: the
        fallback does not appear, because a boundary only catches errors thrown
        during render. The error goes to the browser&apos;s window instead.
      </p>
      <HandlerBoundary>
        <SendWidget />
      </HandlerBoundary>
      <p role="status">
        {reached === ''
          ? 'Reached window, not the boundary: (nothing yet)'
          : `Reached window, not the boundary: ${reached}`}
      </p>
    </div>
  );
}
