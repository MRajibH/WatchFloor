/* A tiny in-memory database for the web sandbox. Nothing leaves the browser. */
const base = new URL('../vendor/sqljs/', self.location.href).href;
importScripts(base + 'sql-wasm.js');
const ready = initSqlJs({ locateFile: (file) => base + file });
let db = null;

ready.then(
  () => self.postMessage({ type: 'ready' }),
  (error) => self.postMessage({ type: 'failed', error: String(error) }),
);

self.onmessage = async (event) => {
  const { id, op, sql, params } = event.data;
  const SQL = await ready;
  try {
    if (op === 'reset') {
      db?.close();
      db = new SQL.Database();
      db.run(sql);
      self.postMessage({ type: 'done', id, rows: [], columns: [] });
      return;
    }
    const statement = db.prepare(sql);
    if (params) statement.bind(params);
    const rows = [];
    while (statement.step() && rows.length < 200) rows.push(statement.get());
    const columns = statement.getColumnNames();
    statement.free();
    self.postMessage({ type: 'done', id, rows, columns });
  } catch (error) {
    self.postMessage({ type: 'done', id, rows: [], columns: [], error: String(error.message ?? error) });
  }
};
