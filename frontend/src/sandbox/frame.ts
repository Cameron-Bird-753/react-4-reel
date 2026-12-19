// The srcdoc document of the sandbox frame
// (docs/architecture/sandbox-spec.md section 4). Static text: no learner code
// is in it; the learner's script arrives later through one postMessage.

export const FRAME_CSP =
  "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; form-action 'none'; base-uri 'none'";

// Same values as the tokens in src/index.css (frame.test.ts compares them).
const FRAME_TOKENS: Record<string, string> = {
  '--bg': '#0d1117',
  '--fg': '#e6edf3',
  '--surface': '#161b22',
  '--border': '#3d444d',
  '--accent': '#4493f8',
};

const FRAME_STYLE = `:root {
  color-scheme: dark;
${Object.entries(FRAME_TOKENS)
  .map(([name, value]) => `  ${name}: ${value};`)
  .join('\n')}
}
body {
  margin: 0;
  padding: 1rem;
  font-family: system-ui, sans-serif;
  font-size: 1rem;
  color: var(--fg);
  background: var(--bg);
}
button, input, textarea, select { font: inherit; }
a { color: var(--accent); }`;

// Runs inside the frame. Written as plain ES5-style text; it must not contain
// a closing script tag.
const BOOT_SCRIPT = `(function () {
  var runId = null;
  var started = false;
  function report(type, payload) {
    var message = { source: 'r4r-sandbox', runId: runId, type: type };
    if (payload) {
      for (var key in payload) {
        if (Object.prototype.hasOwnProperty.call(payload, key)) { message[key] = payload[key]; }
      }
    }
    parent.postMessage(message, '*');
  }
  window.r4rSandbox = { report: report };

  function show(value) {
    if (typeof value === 'string') { return value; }
    if (typeof value === 'function') { return '[function ' + (value.name || 'anonymous') + ']'; }
    try {
      var text = JSON.stringify(value);
      if (text !== undefined) { return text; }
    } catch (e) { /* fall through */ }
    return String(value);
  }
  function bridge(method, level) {
    var original = console[method];
    console[method] = function () {
      var parts = [];
      for (var i = 0; i < arguments.length; i++) { parts.push(show(arguments[i])); }
      var text = parts.join(' ');
      if (text.length > 2000) { text = text.slice(0, 2000); }
      report('console', { level: level, text: text });
      if (typeof original === 'function') { original.apply(console, arguments); }
    };
  }
  bridge('log', 'log');
  bridge('info', 'log');
  bridge('debug', 'log');
  bridge('warn', 'warn');
  bridge('error', 'error');

  window.addEventListener('error', function (event) {
    report('error', { message: String(event.message || (event.error && event.error.message) || 'Error') });
  });
  window.addEventListener('unhandledrejection', function (event) {
    var reason = event.reason;
    report('error', { message: String(reason && reason.message ? reason.message : reason) });
  });
  document.addEventListener('click', function (event) {
    var target = event.target;
    var link = target && target.closest ? target.closest('a[href]') : null;
    if (link) {
      event.preventDefault();
      report('console', { level: 'warn', text: 'Links are turned off in the sandbox.' });
    }
  }, true);

  window.addEventListener('message', function (event) {
    var data = event.data;
    if (started) { return; }
    if (event.source === window.parent && data && data.source === 'r4r-sandbox' && data.type === 'run' && typeof data.script === 'string') {
      started = true;
      runId = typeof data.runId === 'string' ? data.runId : null;
      var element = document.createElement('script');
      element.textContent = data.script;
      document.body.appendChild(element);
    }
  });

  window.addEventListener('load', function () { report('ready'); });
})();`;

export function frameDocument(): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta http-equiv="Content-Security-Policy" content="${FRAME_CSP}">
<meta charset="utf-8">
<title>Sandbox preview</title>
<style>
${FRAME_STYLE}
</style>
</head>
<body>
<div id="root"></div>
<script>
${BOOT_SCRIPT}
</script>
</body>
</html>`;
}
