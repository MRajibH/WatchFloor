'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Icon } from '@/components/ui/icons';
import { useProgress } from '@/lib/progress/store';
import { useStarted } from '@/lib/use-started';

export const pledgeRules = [
  'I test only systems that I own, or that I have written permission to test.',
  'I stay inside the scope I was given, even when I could go further.',
  'I stop and tell the owner when I find private data or cause harm.',
  'I do not use what I learn to spy on, scare, or hurt anyone.',
  'I report what I find honestly, including my own mistakes.',
];

export function Pledge() {
  const pledge = useProgress((s) => s.pledge);
  const setPledge = useProgress((s) => s.setPledge);
  const [name, setName] = useState('');
  const started = useStarted();
  return (
    <section aria-label="Ethics pledge" className="panel max-w-[68ch] px-5 py-5">
      <h3 className="mb-3 text-xl">My pledge</h3>
      <ol className="mb-5 list-decimal space-y-1.5 pl-5">{pledgeRules.map((r) => <li key={r}>{r}</li>)}</ol>
      {pledge ? (
        <p className="flex gap-2 text-ok"><Icon name="check" className="mt-0.5" /><span>Signed by {pledge.name} on {new Date(pledge.at).toLocaleDateString(undefined, { dateStyle: 'long' })}. It is the first piece in <Link href="/toolkit/portfolio/" className="link">your portfolio</Link>.</span></p>
      ) : (
        <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (name.trim()) setPledge(name); }}>
          <div className="min-w-0 flex-1 basis-56"><label htmlFor="pledge" className="mb-1 block">Your name or nickname</label><input id="pledge" readOnly={!started} value={name} onChange={(e) => setName(e.target.value)} className="field" autoComplete="name" maxLength={80} /></div>
          <button type="submit" className="btn btn-go" disabled={!name.trim()}>Sign</button>
        </form>
      )}
    </section>
  );
}
