'use client';

import { type ReactNode, type Ref, useEffect, useId, useRef, useState } from 'react';
import type { BenchLab, KeysLab, SealLab, StreamLab } from '@content/labs/types.ts';
import { Icon } from '@/components/ui/icons';
import { RichText } from '@/components/ui/rich-text';
import { type Box, type Opened, type Person, available, dotted, ecb, lockFor, open, otherSide, person, proves, random, repeated, seal, signWith, undot, unlockWith } from '@/lib/engines/bench';
import { AnswerBox, type EngineProps } from '../shared';

const code = 'overflow-x-auto rounded-sm border border-line bg-ink-0 px-3 py-2 font-mono text-[0.9rem] break-all';
const same = (a: string) => a.replace(/\s+/g, '').toLowerCase();

/** Locks, keys, and seals to try out. Nothing here is a picture of cryptography. The browser really calculates it. */
export default function BenchEngine(props: EngineProps<BenchLab>) {
  const { lab, done, meet } = props;
  if (!available()) return <p role="alert" className="px-5 py-5">Your browser only calculates with real keys on a page that arrived over HTTPS, or from your own computer. Open this page with https:// at the start, and the bench will work.</p>;
  return (
    <div>
      <p className="max-w-[72ch] px-5 py-4"><RichText>{lab.intro}</RichText></p>
      {lab.bench === 'seal' ? <SealBench lab={lab} done={done} meet={meet} /> : lab.bench === 'keys' ? <KeysBench lab={lab} done={done} meet={meet} /> : <StreamBench lab={lab} done={done} meet={meet} />}
    </div>
  );
}

function Part({ title, head, children }: { title: string; head?: Ref<HTMLHeadingElement>; children: ReactNode }) {
  return <section className="border-t border-line px-5 py-5"><h4 ref={head} tabIndex={head ? -1 : undefined} className="mb-3 scroll-mt-20 text-lg outline-none">{title}</h4>{children}</section>;
}
function Field({ label, value, onChange, mono = true, help }: { label: string; value: string; onChange: (v: string) => void; mono?: boolean; help?: string }) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-text-2">{label}</label>
      <input id={id} value={value} onChange={(e) => onChange(e.target.value)} aria-describedby={help ? `${id}h` : undefined} className={`field ${mono ? 'font-mono text-[0.9rem]' : ''}`} autoComplete="off" autoCapitalize="off" spellCheck={false} />
      {help && <p id={`${id}h`} className="mt-1 text-sm text-text-3">{help}</p>}
    </div>
  );
}
const Said = ({ good, children }: { good: boolean | null; children: ReactNode }) => (
  <p role="status" className="mt-3 flex min-h-7 gap-2">{good !== null && <Icon name={good ? 'check' : 'cross'} className={`mt-0.5 ${good ? 'text-ok' : 'text-hostile'}`} />}<span>{children}</span></p>
);

// ---- One shared key ----

const refusals = {
  key: 'That is not a key. It needs 64 characters, from 0 to 9 and from a to f.',
  nonce: 'That is not a nonce. It needs 24 characters, from 0 to 9 and from a to f.',
  box: 'This text is damaged. It needs an even number of characters from 0 to 9 and from a to f, and a tag of 32.',
  refused: 'Refused. Key, nonce, text, and tag do not belong together. You get no half message and no guess. You get nothing.',
};

function SealBench({ lab, done, meet }: EngineProps<SealLab>) {
  const [opened, changed, twice, pattern, read] = lab.goals.map((g) => g.id);
  const [key, setKey] = useState(() => random(32));
  const [message, setMessage] = useState('Meet at gate 3, 06:00');
  const [boxes, setBoxes] = useState<(Box & { of: string; key: string })[]>([]);
  const [trial, setTrial] = useState({ key: '', nonce: '', box: '', tag: '' });
  const [result, setResult] = useState<Opened | null>(null);
  const [old, setOld] = useState(lab.repeats);
  const [blocks, setBlocks] = useState<string[]>([]);
  const lockTitle = useRef<HTMLHeadingElement>(null);

  // The fields can be a screen away from the button that fills them, so the reader is taken there.
  const carry = (k: string, b: Box) => { setTrial({ key: k, nonce: b.nonce, box: b.box, tag: b.tag }); setResult(null); lockTitle.current?.focus({ preventScroll: true }); lockTitle.current?.scrollIntoView({ block: 'nearest' }); };

  const lock = async () => {
    const b = { ...(await seal(key, random(12), message)), of: message, key };
    if (boxes.some((x) => x.of === message && x.key === key && x.box !== b.box)) meet(twice!);
    setBoxes([b, ...boxes].slice(0, 3));
  };
  const unlock = async () => {
    const r = await open(trial.key, trial);
    setResult(r);
    const mine = boxes.find((b) => b.nonce === same(trial.nonce));
    if (!mine) return;
    if (r.ok) meet(opened!);
    const differ = (a: string, b: string) => a.length === b.length && [...a].filter((c, i) => c !== b[i]).length;
    if (!r.ok && r.why === 'refused' && same(trial.key) === mine.key && differ(same(trial.box) + same(trial.tag), mine.box + mine.tag) === 1) meet(changed!);
  };
  const oldWay = async () => {
    const b = await ecb(key, old);
    setBlocks(b);
    if (repeated(b).length) meet(pattern!);
  };
  const twins = repeated(blocks);

  return (
    <>
      <Part title="Lock a message">
        <div className="grid gap-4 lg:grid-cols-2">
          <Field label="Your message" value={message} onChange={setMessage} mono={false} />
          <div className="min-w-0"><p className="mb-1 text-text-2">The shared key, 256 random bits</p><p className={code}>{key}</p></div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="btn btn-go" disabled={!message} onClick={lock}>Lock it</button>
          <button type="button" className="btn" onClick={() => setKey(random(32))}>Make a new key</button>
        </div>
        <ol aria-label="Locked messages, the newest first" aria-live="polite" className="mt-4 space-y-3">
          {boxes.map((b, i) => (
            <li key={b.nonce} className="rounded-sm border border-line p-3">
              <dl className="grid gap-x-4 gap-y-1 font-mono text-[0.9rem] sm:grid-cols-[6rem_minmax(0,1fr)]">
                <dt className="text-text-3">nonce</dt><dd className="break-all">{b.nonce}</dd>
                <dt className="text-text-3">locked text</dt><dd className="break-all">{b.box}</dd>
                <dt className="text-text-3">tag</dt><dd className="break-all">{b.tag}</dd>
              </dl>
              <button type="button" className="btn mt-2" onClick={() => carry(b.key, b)}>{i ? 'Carry this one to the lock' : 'Carry it to the lock'}</button>
            </li>
          ))}
        </ol>
      </Part>
      <Part title="Open a message" head={lockTitle}>
        <div className="grid gap-4 lg:grid-cols-2">
          <Field label="Key" value={trial.key} onChange={(v) => { setTrial({ ...trial, key: v }); setResult(null); }} />
          <Field label="Nonce" value={trial.nonce} onChange={(v) => { setTrial({ ...trial, nonce: v }); setResult(null); }} />
          <Field label="Locked text" value={trial.box} onChange={(v) => { setTrial({ ...trial, box: v }); setResult(null); }} help="Everything in these fields can be changed. Try it." />
          <Field label="Tag" value={trial.tag} onChange={(v) => { setTrial({ ...trial, tag: v }); setResult(null); }} />
        </div>
        <button type="button" className="btn btn-go mt-4" disabled={!trial.key || !trial.box} onClick={unlock}>Open it</button>
        <Said good={result && result.ok}>{result && (result.ok ? <>It says: <strong className="font-semibold">{result.message}</strong></> : refusals[result.why])}</Said>
      </Part>
      <Part title="The old way: every block by itself">
        <p className="mb-3 max-w-[68ch] text-text-2">ECB cuts a message into blocks of 16 characters and locks each of them separately, without a nonce. Lock this message with it, and compare the blocks.</p>
        <Field label="Message for the old way" value={old} onChange={setOld} />
        <button type="button" className="btn mt-3" disabled={!old} onClick={oldWay}>Lock it the old way</button>
        <ol aria-live="polite" className="mt-3 space-y-1.5">{blocks.map((b, i) => <li key={i} className={`flex flex-wrap items-center gap-x-3 rounded-sm border px-3 py-1.5 font-mono text-[0.9rem] ${twins.includes(b) ? 'border-hostile bg-hostile-soft' : 'border-line'}`}><span className="text-text-3">block {i + 1}</span><span className="min-w-0 break-all">{b}</span>{twins.includes(b) && <span className="text-hostile">seen twice</span>}</li>)}</ol>
      </Part>
      <Part title="A note for you">
        <p className="mb-3 max-w-[68ch]"><RichText>{lab.note.from}</RichText></p>
        <dl className={`${code} grid gap-x-4 gap-y-1 sm:grid-cols-[6rem_minmax(0,1fr)]`}>
          {([['key', lab.note.key], ['nonce', lab.note.box.nonce], ['locked text', lab.note.box.box], ['tag', lab.note.box.tag]] as const).map(([k, v]) => <div key={k} className="contents"><dt className="text-text-3">{k}</dt><dd className="break-all">{v}</dd></div>)}
        </dl>
        <button type="button" className="btn mt-3 mb-4" onClick={() => carry(lab.note.key, lab.note.box)}>Put it into the fields above</button>
        <div className="max-w-[34rem]"><AnswerBox label={lab.note.label} accept={lab.note.accept} done={done.includes(read!)} onRight={() => meet(read!)} /></div>
      </Part>
    </>
  );
}

// ---- Two keys ----

type Who = 'you' | 'priya' | 'tomasz';
const names: Record<Who, string> = { you: 'You', priya: 'Priya', tomasz: 'Tomasz' };
type Ring = Record<Who | 'stranger', Person> & { waiting: string; signed: Record<string, string> };
const ringOf = async (lab: KeysLab): Promise<Ring> => {
  const [you, priya, tomasz, stranger] = await Promise.all([person(), person(), person(), person()]);
  const signed = Object.fromEntries(await Promise.all(lab.notes.map(async (n) => [n.id, await signWith((n.signed === 'tomasz' ? tomasz : stranger).sign.privateKey, n.original ?? n.text)] as const)));
  return { you, priya, tomasz, stranger, waiting: await lockFor(you.lock.publicKey, lab.waiting), signed };
};
type Pick = `${Who}-${'public' | 'private'}`;
const held: Pick[] = ['you-public', 'you-private', 'priya-public', 'tomasz-public'];
const keyName = (p: Pick) => { const [who, kind] = p.split('-') as [Who, string]; return `${who === 'you' ? 'your own' : `${names[who]}’s`} ${kind} key`; };

function KeyPicker({ legend, value, onPick }: { legend: string; value: Pick | null; onPick: (p: Pick) => void }) {
  return (
    <div role="group" aria-label={legend}>
      <p className="mb-2 text-text-2">{legend}</p>
      <div className="flex flex-wrap gap-2">{held.map((p) => <button key={p} type="button" aria-pressed={value === p} onClick={() => onPick(p)} className={`btn ${value === p ? 'border-signal bg-signal-soft' : ''}`}><Icon name={p.endsWith('private') ? 'lock' : 'open'} size={18} />{keyName(p).replace(/^y/, 'Y')}</button>)}</div>
    </div>
  );
}

function KeysBench({ lab, done, meet }: EngineProps<KeysLab>) {
  const [send, receive, prove, print] = lab.goals.map((g) => g.id);
  const [ring, setRing] = useState<Ring | null>(null);
  useEffect(() => { let on = true; void ringOf(lab).then((r) => { if (on) setRing(r); }); return () => { on = false; }; }, [lab]);
  const [message, setMessage] = useState(lab.send);
  const [sent, setSent] = useState<{ with: Pick; box: string; reads: Record<Who, string | null> } | null>(null);
  const [tried, setTried] = useState<{ with: Pick; text: string | null } | null>(null);
  const [checks, setChecks] = useState<Record<string, { with: Pick; good: boolean }>>({});
  const [real, setReal] = useState<string | null>(null);
  const [key, setKey] = useState<'mail' | 'directory' | null>(null);
  if (!ring) return <p role="status" className="border-t border-line px-5 py-6 text-text-2">Your browser is making four pairs of keys…</p>;

  const lock = async (p: Pick) => {
    const [who, kind] = p.split('-') as [Who, string];
    if (kind === 'private') { setSent({ with: p, box: '', reads: { you: null, priya: null, tomasz: null } }); return; }
    const box = await lockFor(ring[who].lock.publicKey, message);
    const reads = Object.fromEntries(await Promise.all((Object.keys(names) as Who[]).map(async (w) => [w, await unlockWith(ring[w].lock.privateKey, box)] as const))) as Record<Who, string | null>;
    setSent({ with: p, box, reads });
    if (reads.priya !== null) meet(send!);
  };
  const unlock = async (p: Pick) => {
    const text = p === 'you-private' ? await unlockWith(ring.you.lock.privateKey, ring.waiting) : null;
    setTried({ with: p, text });
    if (text !== null) meet(receive!);
  };
  const check = async (id: string, p: Pick) => {
    const note = lab.notes.find((n) => n.id === id)!;
    const good = p.endsWith('public') && (await proves(ring[p.split('-')[0] as Who].sign.publicKey, note.text, ring.signed[id]!));
    setChecks((c) => ({ ...c, [id]: { with: p, good } }));
  };
  const right = lab.notes.find((n) => n.signed === 'tomasz' && !n.original)!;
  const tested = lab.notes.every((n) => checks[n.id]?.with === 'tomasz-public');
  const chosen = lab.notes.find((n) => n.id === real);

  return (
    <>
      <Part title="The keys on your bench">
        <ul className="grid gap-2 sm:grid-cols-3">
          {(Object.keys(names) as Who[]).map((w) => <li key={w} className="rounded-sm border border-line p-3"><p className="font-medium">{names[w]}</p><p className="flex items-center gap-2 text-text-2"><Icon name="open" size={18} />Public key: {w === 'you' ? 'everybody has it' : 'you have it'}</p><p className="flex items-center gap-2 text-text-2"><Icon name="lock" size={18} />Private key: {w === 'you' ? 'only you have it' : `only ${names[w]} has it`}</p></li>)}
        </ul>
      </Part>
      <Part title="1. Send a secret to Priya">
        <div className="mb-4 max-w-[34rem]"><Field label="Your message" value={message} onChange={(v) => { setMessage(v.slice(0, 60)); setSent(null); }} mono={false} /></div>
        <KeyPicker legend="Lock it with" value={sent?.with ?? null} onPick={lock} />
        <div role="status" className="mt-3 min-h-7">
          {sent && !sent.box && <p>A private key does not lock secrets. Your public key would open the box again, and everybody has that one.</p>}
          {sent && sent.box && <>
            <p className={code}>{sent.box.slice(0, 96)}…</p>
            <ul className="mt-3 space-y-1">{(Object.keys(names) as Who[]).map((w) => <li key={w} className="flex items-center gap-2"><Icon name={sent.reads[w] === null ? 'lock' : 'open'} size={18} className={sent.reads[w] === null ? 'text-text-3' : 'text-signal'} />{names[w]} {sent.reads[w] === null ? 'cannot open it' : `can read: “${sent.reads[w]}”`}</li>)}</ul>
            <p className="mt-2 max-w-[68ch] text-text-2">{sent.reads.priya !== null ? 'Not even you can open it again, and you wrote it. What a public key locks, only its private partner opens.' : 'Locked, but for the wrong person. Who should be able to open it?'}</p>
          </>}
        </div>
      </Part>
      <Part title="2. Open what was sent to you">
        <p className={`${code} mb-4`}>{ring.waiting.slice(0, 96)}…</p>
        <KeyPicker legend="Open it with" value={tried?.with ?? null} onPick={unlock} />
        <Said good={tried && tried.text !== null}>{tried && (tried.text !== null ? <>It says: <strong className="font-semibold">{tried.text}</strong></> : 'It stays closed. This box was locked with your public key.')}</Said>
      </Part>
      <Part title="3. Who really wrote this?">
        <p className="mb-3 max-w-[68ch] text-text-2">Three notes claim to come from Tomasz. Each carries a signature. Check every one of them with the right key, and then decide.</p>
        <ul className="space-y-3">
          {lab.notes.map((n) => {
            const c = checks[n.id];
            return (
              <li key={n.id} className={`rounded-sm border p-4 ${real === n.id ? 'border-signal' : 'border-line'}`}>
                <p className="mb-1">“{n.text}”</p>
                <p className="mb-3 font-mono text-[0.85rem] break-all text-text-3">signature {ring.signed[n.id]!.slice(0, 48)}…</p>
                <KeyPicker legend={`Check note ${n.id} with`} value={c?.with ?? null} onPick={(p) => check(n.id, p)} />
                <Said good={c ? c.good : null}>{c && (c.good ? 'The signature is valid: written with this person’s private key, and not changed since.' : c.with === 'tomasz-public' ? 'The signature does not fit.' : 'The signature does not fit. But is this the key of the person who claims to have written it?')}</Said>
                <button type="button" className="btn mt-1" aria-pressed={real === n.id} disabled={!tested} onClick={() => { setReal(n.id); if (n.id === right.id) meet(prove!); }}>This one is from Tomasz</button>
              </li>
            );
          })}
        </ul>
        <p role="status" className="mt-3 min-h-7 max-w-[68ch]">{!tested ? 'Check all three with the key of the person they claim to come from.' : chosen && <RichText>{chosen.why}</RichText>}</p>
      </Part>
      <Part title="4. Is this really Priya’s key?">
        <p className="mb-3 max-w-[68ch]">An email arrives: “I have a new public key. Please use this one from now on. Priya”. You call Priya on the number you have always used, and she reads the fingerprint of her key to you, group by group.</p>
        <p className="mb-4 rounded-sm border border-line bg-ink-0 px-3 py-2 font-mono text-[0.9rem]">Priya on the phone: {ring.priya.print}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {([['mail', 'The key from the email', ring.stranger.print], ['directory', 'The key from the company directory', ring.priya.print]] as const).map(([id, label, p]) => (
            <div key={id} className={`rounded-sm border p-4 ${key === id ? 'border-signal' : 'border-line'}`}><p className="font-medium">{label}</p><p className="my-2 font-mono text-[0.9rem] break-words">{p}</p><button type="button" className="btn" aria-pressed={key === id} onClick={() => { setKey(id); if (id === 'directory') meet(print!); }}>Use this key</button></div>
          ))}
        </div>
        <p role="status" className="mt-3 min-h-7 max-w-[68ch]">{key === 'mail' ? 'Compare again, group by group. Whoever sent this key could read everything that you lock with it.' : key === 'directory' || done.includes(print!) ? 'The fingerprints are the same. The key in the email belongs to somebody who wanted to read along. Report that message.' : ''}</p>
      </Part>
    </>
  );
}

// ---- The same nonce twice ----

function StreamBench({ lab, done, meet }: EngineProps<StreamLab>) {
  const [spot, begin, secret, repair] = lab.goals.map((g) => g.id);
  const [picked, setPicked] = useState<string[]>([]);
  const [wrong, setWrong] = useState(false);
  const [known, setKnown] = useState('');
  const [fix, setFix] = useState<string | null>(null);
  const found = done.includes(spot!);
  const [a, b] = lab.pair.map((id) => lab.letters.find((l) => l.id === id)!);
  const other = otherSide(a!.box, b!.box, known);
  const longest = Math.min(a!.box.length, b!.box.length) / 2;
  const chosen = lab.fix.options.find((o) => o.id === fix);

  const toggle = (id: string) => { setWrong(false); setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id].slice(-2)); };
  const compare = () => { if (picked.length === 2 && lab.pair.every((p) => picked.includes(p))) meet(spot!); else setWrong(true); };
  const learn = (next: string) => { setKnown(next); if (next.startsWith(lab.start)) meet(begin!); };
  const typeA = (v: string) => learn(undot(v.toUpperCase().slice(0, longest), known));
  const typeB = (v: string) => learn(otherSide(b!.box, a!.box, undot(v.toUpperCase().slice(0, longest), other)));

  return (
    <>
      <Part title="What was recorded">
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Recorded messages">
          <table className="w-full min-w-[46rem] text-left">
            <thead><tr className="border-b border-line text-text-3"><th className="py-2 pr-4 font-medium">Message</th><th className="py-2 pr-4 font-medium">Time</th><th className="py-2 pr-4 font-medium">Nonce</th><th className="py-2 font-medium">Locked text</th></tr></thead>
            <tbody>{lab.letters.map((l) => (
              <tr key={l.id} className={`border-b border-line last:border-b-0 ${found && lab.pair.includes(l.id) ? 'bg-signal-soft' : ''}`}>
                <td className="py-2 pr-4"><label className="flex items-center gap-2.5"><input type="checkbox" className="size-5 accent-[var(--signal)]" aria-label={`Message ${l.id}`} checked={found ? lab.pair.includes(l.id) : picked.includes(l.id)} disabled={found} onChange={() => toggle(l.id)} /><span aria-hidden="true" className="font-medium">{l.id}</span></label></td>
                <td className="py-2 pr-4 font-mono text-[0.9rem]">{l.time}</td><td className="py-2 pr-4 font-mono text-[0.9rem]">{l.nonce}</td><td className="py-2 font-mono text-[0.9rem] whitespace-nowrap">{l.box.slice(0, 44)}{l.box.length > 44 ? '…' : ''}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        {!found && <button type="button" className="btn btn-go mt-4" disabled={picked.length !== 2} onClick={compare}>These two belong together</button>}
        <p role="status" className="mt-2 min-h-7">{found ? 'The same nonce, and the same key in the printer: the same hidden stream lies over both texts.' : wrong && 'Look at the column with the nonces. Two of them are the same.'}</p>
      </Part>
      {found && (
        <Part title="Read both without the key">
          <p className="mb-4 max-w-[68ch] text-text-2">Type what you believe one message says. The other line shows what the second one must then say. If it becomes words, you were right. Then continue in whichever line you can guess the next letter.</p>
          <div className="grid gap-4">
            <Field label={`Message ${a!.id}, ${a!.time}`} value={dotted(known)} onChange={typeA} help={`${known.length} of ${longest} characters`} />
            <Field label={`Message ${b!.id}, ${b!.time}`} value={dotted(other)} onChange={typeB} />
          </div>
          <div className="mt-5 max-w-[34rem]"><AnswerBox label={lab.ask.label} accept={lab.ask.accept} done={done.includes(secret!)} onRight={() => meet(secret!)} /></div>
        </Part>
      )}
      {done.includes(secret!) && (
        <Part title="Repair it">
          <p className="mb-3 max-w-[68ch]"><RichText>{lab.fix.prompt}</RichText></p>
          <div className="max-w-[44rem] space-y-2">{lab.fix.options.map((o) => <button key={o.id} type="button" aria-pressed={fix === o.id} onClick={() => { setFix(o.id); if (o.correct) meet(repair!); }} className={`btn w-full justify-start text-left ${fix === o.id ? (o.correct ? 'border-ok bg-ok-soft' : 'border-hostile bg-hostile-soft') : ''}`}>{o.label}</button>)}</div>
          <p role="status" className="mt-2 min-h-12 max-w-[68ch] text-text-2">{chosen && <RichText>{chosen.why}</RichText>}</p>
        </Part>
      )}
    </>
  );
}
