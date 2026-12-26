declare module 'server-only';
declare module '*.css';
declare module 'sql.js' {
  type Value = string | number | null | Uint8Array;
  class Statement { bind(values: Value[]): boolean; step(): boolean; get(): Value[]; free(): boolean }
  class Database { run(sql: string): Database; exec(sql: string): { columns: string[]; values: Value[][] }[]; prepare(sql: string): Statement; close(): void }
  export default function initSqlJs(options?: { locateFile?: (file: string) => string }): Promise<{ Database: typeof Database }>;
}
