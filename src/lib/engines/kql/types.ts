export type Value = string | number | boolean | Date | null | Value[];
export type ColumnType = 'string' | 'datetime' | 'long' | 'real' | 'bool' | 'timespan' | 'dynamic';
export type Column = { name: string; type: ColumnType; about?: string };
export type Table = { about: string; columns: Column[]; rows: Value[][] };
/** `now` is fixed so that ago(1h) gives the same answer every time a lab is opened. */
export type Tables = { now: number; tables: Record<string, Table> };
export type Result = { columns: Column[]; rows: Value[][] };
export class KqlError extends Error {}
