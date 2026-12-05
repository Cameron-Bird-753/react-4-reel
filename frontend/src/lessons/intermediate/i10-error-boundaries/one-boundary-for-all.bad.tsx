// Lesson i10, Bad variant 1: one error boundary wraps the whole chat panel.
// When the reactions widget throws during render, React replaces the
// boundary's entire subtree, so the room header, the reactions and the
// members disappear together (docs/architecture/lessons-m14-spec.md section
// i10). The page stays up because the demo has that one boundary.
import { Component, useState } from '@lab/react';
import type { ReactNode } from 'react';

type BoundaryProps = { children?: ReactNode };
type BoundaryState = { message: string };

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

// type needed by the strict checker: an error boundary is a class with props
// and state, and getDerivedStateFromError receives the thrown value as unknown.
class PanelBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { message: '' };

  static getDerivedStateFromError(error: unknown): Partial<BoundaryState> {
    return { message: messageOf(error) };
  }

  render() {
    if (this.state.message !== '') {
      return (
        <section role="alert">
          <h4>The whole panel stopped</h4>
          <p>{this.state.message}</p>
          <p>
            One boundary wrapped every widget, so the fallback replaced all of
            them.
          </p>
        </section>
      );
    }

    return this.props.children;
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

function Members() {
  return (
    <section>
      <h4>Members</h4>
      <p>4 people are in this room.</p>
    </section>
  );
}

export function OneBoundaryForAll() {
  return (
    <div>
      <h3>One boundary, one fallback for everything</h3>
      <p>
        A single boundary wraps the room header, the reactions and the
        members. Break the reactions widget: the whole panel below is replaced
        by one fallback, because a boundary swaps out its entire subtree.
      </p>
      <PanelBoundary>
        <RoomHeader />
        <FragileReactions />
        <Members />
      </PanelBoundary>
    </div>
  );
}
