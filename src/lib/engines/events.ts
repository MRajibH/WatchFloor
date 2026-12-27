/** One entry of a Windows event log, as Event Viewer shows it. */
export type WinEvent = {
  /** The record number in the log. */
  no: number; log: string; time: string; id: number; source: string; level: 'Information' | 'Warning' | 'Error' | 'Verbose';
  audit?: 'Success' | 'Failure'; task: string; computer: string;
  title: string;
  /** Sections with their fields, for example ["Subject", [["Account Name", "n.haddad"]]]. */
  fields: [string, [string, string][]][];
};

/** The text on the General tab. */
export const message = (e: WinEvent): string =>
  [e.title, ...e.fields.map(([head, rows]) => `${head ? `${head}:\n` : ''}${rows.map(([k, v]) => `${head ? '\t' : ''}${k ? `${k}:\t${k.length < 15 ? '\t' : ''}` : ''}${v}`).join('\n')}`)].join('\n\n');

export type EventQuery = { log: string; ids: string; text: string; audit: '' | 'Success' | 'Failure' };
export class EventFilterError extends Error {}

/** "4624, 4625" or "4720-4735", as in the filter window of Event Viewer. A minus in front leaves an ID out. */
export function idTest(text: string): (id: number) => boolean {
  const parts = text.split(',').map((x) => x.trim()).filter(Boolean);
  const read = parts.map((p) => {
    const m = /^(-)?(\d{1,5})(?:\s*-\s*(\d{1,5}))?$/.exec(p);
    if (!m) throw new EventFilterError(`I cannot read “${p}”. Write IDs like 4624, 4625 or a range like 4720-4735.`);
    return { out: Boolean(m[1]), from: Number(m[2]), to: Number(m[3] ?? m[2]) };
  });
  const [wanted, unwanted] = [read.filter((r) => !r.out), read.filter((r) => r.out)];
  const inside = (id: number) => (r: { from: number; to: number }) => id >= r.from && id <= r.to;
  return (id) => (!wanted.length || wanted.some(inside(id))) && !unwanted.some(inside(id));
}

export function filterEvents(events: WinEvent[], q: EventQuery): WinEvent[] {
  const ids = idTest(q.ids);
  const words = q.text.toLowerCase().split(/\s+/).filter(Boolean);
  return events.filter((e) => {
    if ((q.log && e.log !== q.log) || !ids(e.id) || (q.audit && e.audit !== q.audit)) return false;
    const all = `${e.source} ${e.task} ${e.computer} ${message(e)}`.toLowerCase();
    return words.every((w) => all.includes(w));
  });
}
