'use client';

import Link from 'next/link';
import { Icon } from '@/components/ui/icons';
import { lessonHref, moduleLabel, readyLessons } from '@/lib/content';
import { dueCards, streak } from '@/lib/progress/due';
import { useProgress } from '@/lib/progress/store';
import { continueWith, isDone } from '@/lib/progress/summary';
import { useNow } from '@/lib/use-now';

export function Dashboard() {
  const now = useNow();
  const lessons = useProgress((s) => s.lessons);
  const cards = useProgress((s) => s.cards);
  const days = useProgress((s) => s.days);
  const labs = useProgress((s) => s.labs);
  const next = continueWith(lessons);
  const done = readyLessons.filter((l) => isDone(lessons, l.id)).length;
  const due = now ? dueCards(cards, now).length : 0;
  const run = now ? streak(days, now) : 0;
  const minutes = readyLessons.filter((l) => isDone(lessons, l.id)).reduce((n, l) => n + l.minutes, 0);
  const facts = [[`${done} of ${readyLessons.length}`, 'lessons finished'], [String(Object.values(labs).filter((l) => l.doneAt).length), 'labs finished'], [`${Math.round(minutes / 60)} h`, 'of learning'], [String(run), run === 1 ? 'day in a row' : 'days in a row']];

  return (
    <div className="panel grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="border-line px-5 py-5 max-lg:border-b lg:border-r">
        {next ? (
          <>
            <p className="text-text-2">{done ? 'Continue with' : 'Start with'}</p>
            <p className="mt-1 font-display text-2xl font-semibold">{next.title}</p>
            <p className="mt-1 text-text-2">{moduleLabel(next.module)}, {next.module.title}, about {next.minutes} minutes</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={lessonHref(next)} className="btn btn-go">{lessons[next.id]?.startedAt ? 'Continue' : 'Start'}<Icon name="arrow" size={18} /></Link>
              {due > 0 && <Link href="/review/" className="btn">Review {due} {due === 1 ? 'card' : 'cards'} first</Link>}
            </div>
          </>
        ) : <><p className="font-display text-2xl font-semibold">You finished every lesson that is ready.</p><p className="mt-1 text-text-2">Keep your daily review going while the next modules are being written.</p>{due > 0 && <Link href="/review/" className="btn btn-go mt-4">Review {due} cards</Link>}</>}
      </div>
      <dl className="grid grid-cols-2 gap-px bg-line">{facts.map(([n, what]) => <div key={what} className="flex flex-col-reverse justify-end bg-ink-1 px-5 py-4"><dt className="text-[0.95rem] text-text-2">{what}</dt><dd className="font-mono text-xl">{n}</dd></div>)}</dl>
    </div>
  );
}
