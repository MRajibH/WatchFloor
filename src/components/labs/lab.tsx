'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { type ComponentType, useState } from 'react';
import type { Lab as LabConfig, LabMeta } from '@content/labs/types.ts';
import { Icon } from '@/components/ui/icons';
import { RichText } from '@/components/ui/rich-text';
import { labLoaders } from '@/generated/lab-loaders';
import { useProgress } from '@/lib/progress/store';
import { type EngineProps, Goals } from './shared';

const Opening = () => <p className="p-6 text-text-2">Opening the lab…</p>;
// Each engine is its own download, fetched when a learner starts that kind of lab.
const engines = {
  sort: dynamic(() => import('./engines/sort'), { loading: Opening }),
  checklist: dynamic(() => import('./engines/checklist'), { loading: Opening }),
  alert: dynamic(() => import('./engines/alert'), { loading: Opening }),
  encoder: dynamic(() => import('./engines/encoder'), { loading: Opening }),
  subnet: dynamic(() => import('./engines/subnet'), { loading: Opening }),
  terminal: dynamic(() => import('./engines/terminal'), { loading: Opening }),
  powershell: dynamic(() => import('./engines/powershell'), { loading: Opening }),
  events: dynamic(() => import('./engines/events'), { loading: Opening }),
  packets: dynamic(() => import('./engines/packets'), { loading: Opening }),
  python: dynamic(() => import('./engines/python'), { loading: Opening }),
  script: dynamic(() => import('./engines/script'), { loading: Opening }),
  web: dynamic(() => import('./engines/web'), { loading: Opening }),
  siem: dynamic(() => import('./engines/siem'), { loading: Opening }),
  inbox: dynamic(() => import('./engines/inbox'), { loading: Opening }),
  patch: dynamic(() => import('./engines/patch'), { loading: Opening }),
  bench: dynamic(() => import('./engines/bench'), { loading: Opening }),
} as unknown as Record<LabConfig['engine'], ComponentType<EngineProps<LabConfig>>>;

const none: string[] = [];
const PLEDGE_LESSON = 'm00.04';

export function LabPanel({ meta, level = 'h3' }: { meta: LabMeta; level?: 'h1' | 'h2' | 'h3' }) {
  const Title = level;
  const done = useProgress((s) => s.labs[meta.id]?.goals ?? none);
  const once = useProgress((s) => Boolean(s.labs[meta.id]?.doneAt));
  const allowed = useProgress((s) => !meta.needsPledge || Boolean(s.lessons[PLEDGE_LESSON]?.doneAt));
  const meetGoal = useProgress((s) => s.meetGoal);
  const countHint = useProgress((s) => s.countHint);
  const resetLab = useProgress((s) => s.resetLab);
  const [lab, setLab] = useState<LabConfig | null>(null);
  const [round, setRound] = useState(0);
  const [status, setStatus] = useState<'idle' | 'loading' | 'failed'>('idle');

  const start = async () => {
    setStatus('loading');
    try {
      setLab((await labLoaders[meta.id]!()).default);
      setStatus('idle');
    } catch {
      setStatus('failed');
    }
  };
  const again = () => { resetLab(meta.id); setRound((r) => r + 1); };
  const Engine = engines[meta.engine];
  const complete = meta.goals.every((g) => done.includes(g.id));

  return (
    <section aria-label={`Lab: ${meta.title}`} id="lab" className="scroll-mt-20 rounded-md border border-line-strong bg-ink-1" data-pagefind-ignore>
      <div className="flex flex-wrap items-start gap-x-4 gap-y-2 border-b border-line px-5 py-4">
        <Icon name="lab" size={24} className="mt-1 text-signal" />
        <div className="min-w-0 flex-1 basis-60">
          <Title className="text-xl">{meta.title}</Title>
          <p className="mt-1 max-w-[62ch] text-text-2"><RichText>{meta.summary}</RichText></p>
        </div>
        <p className="font-mono text-sm text-text-2">{once ? 'Finished' : `About ${meta.minutes} min`}</p>
      </div>
      {lab ? (
        <>
          <div className="border-b border-line px-5 py-5"><Goals key={round} goals={meta.goals} done={done} onHint={() => countHint(meta.id)} /></div>
          <Engine key={round} lab={lab} done={done} meet={(goal) => meetGoal(meta.id, goal, meta.goals.map((g) => g.id))} />
          <div role="status">{complete && <div className="border-t border-line bg-ok-soft px-5 py-4"><p className="font-semibold">Lab finished.</p><p className="mt-1 max-w-[68ch]"><RichText>{meta.debrief}</RichText></p></div>}</div>
          <div className="border-t border-line px-5 py-3"><button type="button" className="btn btn-quiet -ml-4" onClick={again}><Icon name="restart" size={18} />Start this lab again</button></div>
        </>
      ) : allowed ? (
        <div className="px-5 py-5">
          <ul className="mb-5 space-y-1.5">{meta.goals.map((g) => <li key={g.id} className="flex gap-2.5"><span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-signal" /><span className="min-w-0"><RichText>{g.text}</RichText></span></li>)}</ul>
          <button type="button" className="btn btn-go" onClick={start} disabled={status === 'loading'}>{status === 'loading' ? 'Opening…' : once ? 'Open the lab again' : 'Start the lab'}</button>
          {status === 'failed' && <p role="alert" className="mt-3 text-hostile">The lab did not load. Check your connection and press the button again.</p>}
        </div>
      ) : (
        <div className="flex gap-3 px-5 py-5"><Icon name="lock" className="mt-0.5 text-text-3" /><p>This lab practises an attack on a pretend system. It opens after you finish <Link href="/learn/start-here/permission/" className="link">Permission, the law, and you</Link>.</p></div>
      )}
    </section>
  );
}
