// Builds the one classic script that runs inside the sandbox frame
// (docs/architecture/sandbox-spec.md section 3). Pure: no learner code runs
// here. The sources and the learner's code are inserted as code, never inside
// a string, into a small module table.
import type { SandboxModuleId } from './reactSources';

export type RunScriptInput = {
  sources: Record<SandboxModuleId, string>;
  code: string;
  strict: boolean;
};

function factory(text: string): string {
  return `function (module, exports, require) {\n${text}\n}`;
}

export function buildRunScript(input: RunScriptInput): string {
  const entries = (Object.keys(input.sources) as SandboxModuleId[]).map(
    (id) => `${JSON.stringify(id)}: ${factory(input.sources[id])}`,
  );
  entries.push(`"./App": ${factory(input.code)}`);

  return `(function () {
var process = { env: { NODE_ENV: "development" } };
var failed = false;
function report(type, payload) {
  if (type === 'error') { failed = true; }
  window.r4rSandbox.report(type, payload);
}
var factories = {
${entries.join(',\n')}
};
var cache = {};
function require(id) {
  if (cache[id]) { return cache[id].exports; }
  if (!Object.prototype.hasOwnProperty.call(factories, id)) {
    throw new Error('Only react, react-dom and react-dom/client can be imported here: ' + id);
  }
  var module = { exports: {} };
  cache[id] = module;
  factories[id].call(module.exports, module, module.exports, require);
  return module.exports;
}
try {
  var App = require('./App').default;
  if (typeof App !== 'function') {
    report('error', { message: 'export default must be a component (a function).' });
  } else {
    var React = require('react');
    var ReactDOM = require('react-dom');
    var root = require('react-dom/client').createRoot(document.getElementById('root'), {
      onUncaughtError: function (error, info) {
        report('error', {
          message: String(error && error.message ? error.message : error),
          componentStack: info && info.componentStack ? String(info.componentStack) : undefined
        });
      },
      onRecoverableError: function (error) {
        report('error', { message: String(error && error.message ? error.message : error) });
      }
    });
    window.r4rSandbox.root = root;
    ReactDOM.flushSync(function () {
      root.render(${input.strict
        ? "React.createElement(React.StrictMode, null, React.createElement(App))"
        : 'React.createElement(App)'});
    });
    if (!failed) { report('ran', {}); }
  }
} catch (error) {
  report('error', { message: String(error && error.message ? error.message : error) });
}
})();
`;
}
