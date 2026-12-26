'use client';

import Link from 'next/link';
import { type KeyboardEvent, useState } from 'react';
import { Icon } from '@/components/ui/icons';
import { RichText } from '@/components/ui/rich-text';
import rawCards from '@/generated/cards.json';
import { findLesson, lessonHref } from '@/lib/content';
import type { Card } from '@/lib/content/schema';
import { DAY, dueCards, nextIn } from '@/lib/progress/due';
import { type GradeId, answerCard, grades } from '@/lib/progress/review';
import { useProgress } from '@/lib/progress/store';
import { useNow } from '@/lib/use-now';

const cards = new Map((rawCards as Card[]).map((c) => [c.id, c]));

export function Review() {
  const now = useNow();
  const saved = useProgress((s) => s.cards);
  const saveCard = useProgress((s) => s.saveCard);
  const [shown, setShown] = useState(false);
  const [count, setCount] = useState(0);
  const known = Object.fromEntries(Object.entries(saved).filter(([id]) => cards.has(id)));
  const queue = dueCards(known, now);
  const id = queue[0];
  const card = id ? cards.get(id) : undefined;

  if (!Object.keys(known).length) {
    return <div className="panel px-6 py-8"><h2 className="text-2xl">No cards yet</h2><p className="mt-2 mb-5 max-w-[56ch] text-text-2">When you finish a lesson, its cards appear here. They come back just before you would forget them.</p><Link href="/course/" className="btn btn-go">Go to the course</Link></div>;
  }
  if (!id || !card) {
    const upcoming = Object.values(known).filter((c) => c.reps > 0).map((c) => c.due).sort((a, b) => a - b)[0];
    const week = Object.values(known).filter((c) => c.reps > 0 && c.due < now + 7 * DAY).length;
    return <div className="panel px-6 py-8" role="status"><h2 className="text-2xl">{count ? `Done. You reviewed ${count} ${count === 1 ? 'card' : 'cards'}.` : 'Nothing is due right now.'}</h2><p className="mt-2 mb-5 max-w-[56ch] text-text-2">{upcoming ? `The next card comes back in ${nextIn(upcoming, now)}. ${week} ${week === 1 ? 'card is' : 'cards are'} due within a week.` : 'New cards arrive when you finish a lesson.'}</p><Link href="/course/" className="btn btn-go">Continue the course</Link></div>;
  }

  const lesson = findLesson(card.lesson);
  const state = known[id]!;
  const grade = (g: GradeId) => { saveCard(id, answerCard(state, g, now)); setShown(false); setCount(count + 1); };
  const onKey = (e: KeyboardEvent) => {
    if (!shown && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); setShown(true); }
    else if (shown && /^[1-4]$/.test(e.key)) { e.preventDefault(); grade(grades[Number(e.key) - 1]!.id); }
  };

  return (
    <div onKeyDown={onKey} data-keys>
      <p className="mb-3 font-mono text-sm text-text-2" role="status">{queue.length} left today</p>
      <div className="panel">
        <div className="min-h-64 px-6 py-8">
          <p className="font-display text-[1.55rem] leading-snug font-semibold"><RichText>{card.q}</RichText></p>
          {shown && <p className="mt-6 max-w-[56ch] border-t border-line pt-6 text-xl leading-relaxed"><RichText>{card.a}</RichText></p>}
        </div>
        <div className="border-t border-line px-6 py-4">
          {shown ? (
            <><p className="mb-2.5 text-text-2">How well did you remember it?</p><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{grades.map((g, i) => <button key={g.id} type="button" autoFocus={g.id === 'good'} className="btn flex-col gap-0 py-2" onClick={() => grade(g.id)}><span>{i + 1}. {g.label}</span><span className="font-mono text-xs text-text-2">{nextIn(answerCard(state, g.id, now).due, now)}</span></button>)}</div></>
          ) : <button key={id} type="button" autoFocus className="btn btn-go" onClick={() => setShown(true)}>Show the answer</button>}
        </div>
      </div>
      <p className="mt-3 flex flex-wrap justify-between gap-3 text-[0.95rem] text-text-3">{lesson && <Link href={lessonHref(lesson)} className="flex items-center gap-1.5 underline underline-offset-4"><Icon name="book" size={16} />{lesson.title}</Link>}<span>Space shows the answer. Keys 1 to 4 choose.</span></p>
    </div>
  );
}
