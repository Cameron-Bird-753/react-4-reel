// Lesson b11, Bad variant: "Remove banner" deletes a node React rendered, but
// React's state still says the banner is shown. "Hide banner" then asks React
// to remove the node again; its record still points at the removed node, and
// the commit throws a NotFoundError from removeChild. An error boundary inside
// this demo keeps the page up and shows the message
// (docs/architecture/lessons-m6-spec.md section b11; docs/architecture/
// lesson-spec.md sections 5 and 11). Typed TypeScript: typed props, no `any`.
import { Component, useState } from '@lab/react';
import type { ReactNode } from 'react';

// type needed by the strict checker: an error boundary is a class with props
// and state.
class Boundary extends Component<{ children?: ReactNode }, { message: string }> {
  state = { message: '' };

  static getDerivedStateFromError(error: unknown) {
    return { message: error instanceof Error ? error.message : String(error) };
  }

  render() {
    if (this.state.message !== '') {
      return (
        <div role="alert">
          <h4>Error boundary</h4>
          <p>{this.state.message}</p>
          <p>Check the Console: it names the removed element.</p>
        </div>
      );
    }

    return this.props.children;
  }
}

function Banner() {
  const [showBanner, setShowBanner] = useState(true);

  function removeBanner() {
    // The direct removal: React has no idea its node is already gone.
    document.getElementById('b11-banner')?.remove();
  }

  function hideBanner() {
    // React now tries to remove the same node again and throws.
    setShowBanner(false);
  }

  return (
    <div>
      <p>{`Banner: ${showBanner ? 'shown' : 'hidden'}`}</p>
      {showBanner && (
        <div id="b11-banner" role="note">
          Free delivery this week
        </div>
      )}
      <button type="button" onClick={removeBanner}>
        Remove banner
      </button>
      <button type="button" onClick={hideBanner}>
        Hide banner
      </button>
    </div>
  );
}

export function RemoveReactNode() {
  return (
    <div>
      <h3>Remove a React-owned node</h3>
      <Boundary>
        <Banner />
      </Boundary>
      <p>Check the Console if the boundary does not catch the error.</p>
    </div>
  );
}
