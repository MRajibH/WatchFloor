'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Icon } from '@/components/ui/icons';
import { courseIndex, moduleHref } from '@/lib/content';
import { useProgress } from '@/lib/progress/store';
import { moduleState } from '@/lib/progress/summary';
import { type Found, readPost } from '@/lib/toolkit/job-post';

const example = `Junior SOC Analyst, Lanternfish Logistics
You will monitor alerts in our SIEM and investigate suspicious activity.
You write clear, short incident notes and hand over to the next shift.
What we need:
- Good understanding of TCP/IP, DNS, and HTTP
- Basic knowledge of Windows and Linux
- Willing to work shifts
Nice to have:
- Some Python
- Security+ or a similar certificate
- Experience with Microsoft Sentinel or Azure`;

export function JobPostTool() {
  const [text, setText] = useState('');
  const [read, setRead] = useState<ReturnType<typeof readPost> | null>(null);
  const lessons = useProgress((s) => s.lessons);
  const run = (t: string) => { setText(t); setRead(readPost(t)); };
  const group = (level: Found['level']) => read?.found.filter((f) => f.level === level) ?? [];

  const list = (items: Found[]) => (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((f) => (
        <li key={f.id} className="py-3.5">
          <p className="font-medium">{f.name}</p>
          <p className="mt-0.5 text-text-2">“{f.quote}”</p>
          <p className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-[0.95rem]">{f.modules.map((id) => { const mod = courseIndex.find((m) => m.id === id)!; const { state, done } = moduleState(mod, lessons); return <Link key={id} href={moduleHref(mod)} className="flex items-center gap-1.5 underline underline-offset-4"><Icon name={state === 'done' ? 'check' : 'arrow'} size={16} className={state === 'done' ? 'text-ok' : 'text-text-3'} />{mod.title}{state === 'started' && ` (${done} of ${mod.lessons.length})`}{state === 'planned' && ' (coming)'}</Link>; })}</p>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="space-y-8">
      <div>
        <label htmlFor="post" className="mb-2 block font-medium">Paste the text of a job post</label>
        <textarea id="post" rows={10} className="field" value={text} onChange={(e) => setText(e.target.value)} />
        <div className="mt-3 flex flex-wrap gap-2"><button type="button" className="btn btn-go" disabled={text.trim().length < 30} onClick={() => run(text)}>Read the post</button><button type="button" className="btn" onClick={() => run(example)}>Show me an example</button></div>
        <p className="mt-2 text-[0.95rem] text-text-3">The text stays on this page. It looks for key words, so read the post yourself as well.</p>
      </div>
      {read && (
        <div role="status" className="space-y-8">
          {read.found.length === 0 ? <p>No security skills were found in this text. Check that you pasted the whole post.</p> : (
            <>
              {(read.years !== null || read.degree) && <p className="panel px-5 py-4">{read.years !== null && `The post mentions ${read.years} ${read.years === 1 ? 'year' : 'years'} of experience. ${read.years <= 2 ? 'Apply, and use your portfolio as proof.' : read.years === 3 ? 'It is often worth trying if you meet the other points.' : 'This is probably not an entry-level job.'} `}{read.degree === 'must' && 'A degree seems to be required.'}{read.degree === 'plus' && 'A degree helps, or something equal to it.'}</p>}
              {group('must').length > 0 && <section><h2 className="mb-1 text-2xl">Show proof of these</h2><p className="mb-3 text-text-2">Put your evidence for them at the top of your CV.</p>{list(group('must'))}</section>}
              {group('plus').length > 0 && <section><h2 className="mb-1 text-2xl">These help</h2><p className="mb-3 text-text-2">You can apply without them.</p>{list(group('plus'))}</section>}
            </>
          )}
        </div>
      )}
    </div>
  );
}
