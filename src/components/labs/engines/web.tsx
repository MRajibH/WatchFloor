'use client';

import { useEffect, useId, useState } from 'react';
import type { WebLab } from '@content/labs/types.ts';
import { Icon } from '@/components/ui/icons';
import { Job } from '@/lib/worker';
import { Colour, type EngineProps } from '../shared';

type Reply = { type: 'done'; rows: (string | number | null)[][]; columns: string[]; error?: string };
type Entry = { user: string; pass: string; sql: string; safe: boolean; outcome: 'in' | 'refused' | 'crashed'; detail: string };

const seedSql = `
create table drivers (id integer primary key, username text, password text, role text);
insert into drivers values (1,'admin','k9!vTz-not-guessable','administrator'),(2,'l.moreau','Pd7#x-also-long','coordinator'),(3,'s.ito','wQ4-something-else','driver');`;

const code = {
  unsafe: `sql = "SELECT username, role FROM drivers WHERE username = '" + username\n    + "' AND password = '" + password + "'"\nrow = db.execute(sql).fetchone()`,
  safe: `sql = "SELECT username, role FROM drivers WHERE username = ? AND password = ?"\nrow = db.execute(sql, (username, password)).fetchone()`,
};

/**
 * A pretend login page with a real database behind it, all inside this browser tab.
 * The learner breaks it, fixes it, and proves the fix. (A real site would also
 * store password hashes. Lesson 7.2 covers that.)
 */
export default function WebEngine({ lab, meet }: EngineProps<WebLab>) {
  const [crash, bypass, fix, spot] = lab.goals.map((g) => g.id);
  const ids = useId();
  const [db] = useState(() => new Job<Reply>('sql-worker.js', false));
  const [ready, setReady] = useState<'loading' | 'yes' | 'failed'>('loading');
  const [user, setUser] = useState('l.moreau');
  const [pass, setPass] = useState('guess');
  const [safe, setSafe] = useState(false);
  const [log, setLog] = useState<Entry[]>([]);
  const [flagged, setFlagged] = useState<number | null>(null);

  useEffect(() => {
    let live = true;
    db.ask({ op: 'reset', sql: seedSql }, 20_000).then(() => live && setReady('yes'), () => live && setReady('failed'));
    return () => { live = false; db.stop(); };
  }, [db]);

  const built = `SELECT username, role FROM drivers WHERE username = '${user}' AND password = '${pass}'`;
  const attack = (e: Entry) => e.outcome === 'in' && !e.safe;

  const signIn = async () => {
    const reply = safe
      ? await db.ask({ op: 'query', sql: 'SELECT username, role FROM drivers WHERE username = ? AND password = ?', params: [user, pass] }, 5000)
      : await db.ask({ op: 'query', sql: built }, 5000);
    const row = reply.rows[0];
    const entry: Entry = { user, pass, safe, sql: safe ? 'SELECT … WHERE username = ? AND password = ?' : built, outcome: reply.error ? 'crashed' : row ? 'in' : 'refused', detail: reply.error ?? (row ? `Signed in as ${row[0]} (${row[1]})` : 'Wrong username or password') };
    setLog((l) => [entry, ...l].slice(0, 8));
    setFlagged(null);
    if (entry.outcome === 'crashed') meet(crash!);
    if (attack(entry)) meet(bypass!);
    if (safe && entry.outcome === 'refused' && log.some((e) => attack(e) && e.user === user && e.pass === pass)) meet(fix!);
  };

  const last = log[0];
  return (
    <div className="grid lg:grid-cols-2">
      <div className="border-line px-5 py-5 max-lg:border-b lg:border-r">
        <div className="mx-auto max-w-sm rounded-md border border-line-strong bg-ink-0">
          <p className="border-b border-line px-4 py-2 font-mono text-sm text-text-3">portal.lanternfish.example</p>
          <form className="space-y-3 p-5" onSubmit={(e) => { e.preventDefault(); void signIn(); }}>
            <h4 className="text-xl">Driver portal</h4>
            <div><label htmlFor={`${ids}u`} className="mb-1 block">Username</label><input id={`${ids}u`} className="field font-mono" value={user} onChange={(e) => setUser(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} /></div>
            <div><label htmlFor={`${ids}p`} className="mb-1 block">Password</label><input id={`${ids}p`} className="field font-mono" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} /></div>
            <button type="submit" className="btn btn-go w-full" disabled={ready !== 'yes'}>{ready === 'loading' ? 'Starting the database…' : 'Sign in'}</button>
          </form>
          <p role="status" className={`min-h-14 border-t border-line px-5 py-3 ${last?.outcome === 'in' ? 'text-ok' : last ? 'text-hostile' : 'text-text-3'}`}>{ready === 'failed' ? 'The database did not load. Check your connection and start the lab again.' : last ? (last.outcome === 'crashed' ? `Server error: ${last.detail}` : last.detail) : 'Nobody is signed in.'}</p>
        </div>
      </div>
      <div className="min-w-0 space-y-5 px-5 py-5">
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h4 className="text-lg">The server code</h4><label className="btn"><input type="checkbox" className="accent-[var(--signal-fill)]" checked={safe} onChange={(e) => setSafe(e.target.checked)} />Use the fixed version</label></div>
          <pre tabIndex={0} className="overflow-x-auto rounded-sm border border-line bg-ink-0 p-3 text-[0.85rem]"><Colour text={safe ? code.safe : code.unsafe} lang="python" /></pre>
        </div>
        <div>
          <h4 className="mb-2 text-lg">What the database receives</h4>
          <pre tabIndex={0} aria-live="off" className="overflow-x-auto rounded-sm border border-line bg-ink-0 p-3 text-[0.85rem] whitespace-pre-wrap">{safe ? <><Colour text="SELECT username, role FROM drivers WHERE username = ? AND password = ?" lang="sql" />{'\n'}<span className="text-text-2">value 1: {JSON.stringify(user)}{'\n'}value 2: {JSON.stringify(pass)}</span></> : <Colour text={built} lang="sql" />}</pre>
          <p className="mt-1.5 text-[0.95rem] text-text-2">{safe ? 'The question and the values travel separately, so a value can never become part of the question.' : 'Your typing is pasted straight into the question. Watch it change as you type.'}</p>
        </div>
        <div>
          <h4 className="mb-2 text-lg">Sign-in log</h4>
          {log.length ? <ul className="space-y-1.5">{log.map((e, i) => (
            <li key={log.length - i} className={`flex items-start gap-3 rounded-sm border bg-ink-0 px-3 py-2 font-mono text-[0.83rem] ${flagged === i ? (attack(e) ? 'border-ok' : 'border-hostile') : 'border-line'}`}>
              <span className="min-w-0 flex-1 break-all">user={JSON.stringify(e.user)} result={e.outcome === 'in' ? 'success' : e.outcome === 'crashed' ? 'server_error' : 'failure'}</span>
              <button type="button" className="shrink-0 text-signal underline underline-offset-4" onClick={() => { setFlagged(i); if (attack(e)) meet(spot!); }}>Report</button>
            </li>))}</ul> : <p className="text-text-3">Each sign-in attempt appears here, as the watch floor would see it.</p>}
          <p role="status" className="mt-1.5 min-h-6 text-[0.95rem]">{flagged !== null && log[flagged] && (attack(log[flagged]) ? <span className="text-ok"><Icon name="check" size={16} className="mr-1 inline" />Yes. A real username never contains quotes and SQL, and this one succeeded.</span> : 'That line is worth a look, but it is not the break-in. Which attempt got in without a password?')}</p>
        </div>
      </div>
    </div>
  );
}
