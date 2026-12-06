// Lesson a11, Bad variant: React 18 code that React 19 removed or ignores
// (docs/architecture/lessons-m16-spec.md section 0 and section a11). The two
// removed calls are shown as text, because calling them would take the demo
// down: ReactDOM.render throws "render is not a function" in React 19 and a
// string ref is rejected. The defaultProps part is live: React 19 ignores
// defaultProps on a function component, so the fallback text is missing. The
// demo test checks that live result, so the lesson only claims what the
// installed React really does.
//
// Typed TypeScript: typed props and a typed function-with-defaultProps shape,
// no `any`.
import type { ReactElement } from 'react';

type LegacyCardProps = {
  owner?: string;
};

// React 18 allowed `OwnerCard.defaultProps = ...`; the React 19 types no
// longer describe defaultProps on a function component, so the demo keeps the
// legacy shape in one explicit type instead of casting with `as`.
type LegacyComponent = ((props: LegacyCardProps) => ReactElement) & {
  defaultProps?: Partial<LegacyCardProps>;
};

const OwnerCard: LegacyComponent = ({ owner }) => (
  <p>Card owner: {owner ?? '(missing)'}</p>
);

// The React 18 code. React 19 ignores this for function components; class
// components still support defaultProps.
OwnerCard.defaultProps = { owner: 'QA Engineer' };

export function LegacyApiCall() {
  return (
    <div>
      <h3>Ops Dashboard: React 18 code that React 19 removed</h3>
      <p>
        This is what the migration looked at. The first two snippets are shown
        as text: in React 19 the legacy root call is not a function and a string
        ref is rejected, so running them would break the demo page. The last
        part runs for real: the component still sets <code>defaultProps</code>,
        and React 19 ignores it for function components.
      </p>

      <section aria-label="Removed: ReactDOM.render">
        <h4>ReactDOM.render (removed in React 19)</h4>
        <pre>{`// React 18: printed a deprecation warning, then mounted the app
import { render } from 'react-dom';
render(<App />, document.getElementById('root'));

// React 19: render is not a function; use the root API instead
import { createRoot } from 'react-dom/client';
const root = createRoot(document.getElementById('root'));
root.render(<App />);`}</pre>
      </section>

      <section aria-label="Removed: string refs">
        <h4>String refs (removed in React 19)</h4>
        <pre>{`// React 18: the ref name was a string on the element
class SearchBox extends React.Component {
  componentDidMount() {
    this.refs.input.focus();
  }
  render() {
    return <input ref="input" />;
  }
}

// React 19: pass a ref callback or an object ref instead
class SearchBox extends React.Component {
  componentDidMount() {
    this.input?.focus();
  }
  render() {
    return <input ref={(node) => { this.input = node; }} />;
  }
}`}</pre>
      </section>

      <section aria-label="Ignored: defaultProps on a function component">
        <h4>defaultProps on a function component (ignored in React 19)</h4>
        <pre>{`// React 18: React filled in the missing prop
function OwnerCard({ owner }) {
  return <p>Card owner: {owner}</p>;
}
OwnerCard.defaultProps = { owner: 'QA Engineer' };

// React 19: use an ES6 default parameter instead
function OwnerCard({ owner = 'QA Engineer' }) {
  return <p>Card owner: {owner}</p>;
}`}</pre>
        <OwnerCard />
        <p>
          React 19 ignores <code>defaultProps</code> here, so the fallback text
          is missing. Class components still support it; function components
          use a default parameter.
        </p>
      </section>

      <p>
        React 18.3 printed warnings for these calls. React 19 removes or
        ignores them, and the upgrade guide (linked from the Good variant) names
        the replacement for each one.
      </p>
    </div>
  );
}
