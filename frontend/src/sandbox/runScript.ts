// Builds the one classic script that runs inside the sandbox frame
// (docs/architecture/sandbox-spec.md section 3). Pure: no learner code runs
// here. The sources and the learner's code are inserted as code, never inside
// a string, into a small module table.
import type { MapSources } from './mapSources';
import type { SandboxModuleId } from './reactSources';

export type RunScriptInput = {
  sources: Record<SandboxModuleId, string>;
  code: string;
  strict: boolean;
  // The render map's recorder (render-map-spec section 5). Without it the code
  // runs in the same way and there is no map.
  map?: MapSources | null;
};

function factory(text: string): string {
  return `function (module, exports, require) {\n${text}\n}`;
}

export function buildRunScript(input: RunScriptInput): string {
  const entries = (Object.keys(input.sources) as SandboxModuleId[]).map(
    (id) => `${JSON.stringify(id)}: ${factory(input.sources[id])}`,
  );
  for (const [id, text] of Object.entries(input.map ?? {})) {
    entries.push(`${JSON.stringify(id)}: ${factory(text)}`);
  }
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
  factories[id].call(module.exports, module, module.exports, id === './App' ? appRequire : require);
  return module.exports;
}
var map = null;
try {
  if (factories['./frameMap']) {
    map = require('./frameMap').startFrameMap(require('react'), require('react/jsx-dev-runtime'), report);
  }
} catch (error) {
  map = null;
}
function appRequire(id) {
  if (map && id === 'react') { return map.react; }
  if (map && id === 'react/jsx-dev-runtime') { return map.jsxDevRuntime; }
  return require(id);
}
try {
  var App = require('./App').default;
  if (typeof App !== 'function') {
    report('error', { message: 'export default must be a component (a function).' });
  } else {
    if (map) { App = map.trace(App); }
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
    var app = React.createElement(App);
    if (map) { map.top(app); }
    ReactDOM.flushSync(function () {
      root.render(${input.strict ? 'React.createElement(React.StrictMode, null, app)' : 'app'});
    });
    if (!failed) { report('ran', {}); }
  }
} catch (error) {
  report('error', { message: String(error && error.message ? error.message : error) });
}
})();
`;
}
