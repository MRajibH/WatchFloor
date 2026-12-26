/*
 * Runs learner Python away from the page. The page stops this worker if a
 * program runs too long, so an endless loop can never freeze the lesson.
 */
const base = new URL('../vendor/pyodide/', self.location.href).href;

const ready = (async () => {
  const { loadPyodide } = await import(base + 'pyodide.mjs');
  const py = await loadPyodide({ indexURL: base });
  // Lab code works on the files it is given. It has no reason to use the network.
  for (const name of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'WebTransport']) {
    try {
      Object.defineProperty(self, name, { value: undefined, configurable: false, writable: false });
    } catch {
      /* already locked down */
    }
  }
  return py;
})();

ready.then(
  () => self.postMessage({ type: 'ready' }),
  (error) => self.postMessage({ type: 'failed', error: String(error) }),
);

self.onmessage = async (event) => {
  const { id, code, check, files } = event.data;
  const py = await ready;
  const lines = [];
  const write = (text) => {
    if (lines.length < 2000) lines.push(text);
  };
  py.setStdout({ batched: write });
  py.setStderr({ batched: write });
  py.setStdin({ stdin: () => null });
  for (const [path, text] of Object.entries(files ?? {})) py.FS.writeFile(path, text);

  const scope = py.toPy({ __name__: '__main__' });
  let error = null;
  let checks = null;
  try {
    await py.runPythonAsync(code, { globals: scope, filename: 'main.py' });
  } catch (e) {
    error = tidy(String(e.message ?? e));
  }
  if (check) {
    try {
      scope.set('_output', lines.join('\n'));
      scope.set('_error', error);
      const result = await py.runPythonAsync(check, { globals: scope, filename: 'check.py' });
      checks = result?.toJs ? result.toJs({ dict_converter: Object.fromEntries }) : result;
    } catch (e) {
      checks = { _broken: tidy(String(e.message ?? e)) };
    }
  }
  scope.destroy();
  self.postMessage({ type: 'done', id, output: lines.join('\n'), error, checks });
};

/** Keep the part of a traceback that points at the learner's own code. */
function tidy(trace) {
  const start = trace.indexOf('  File "main.py"');
  return start > 0 ? 'Traceback (most recent call last):\n' + trace.slice(start).trimEnd() : trace.trimEnd();
}
