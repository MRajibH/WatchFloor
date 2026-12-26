'use client';

import Link from 'next/link';
import type { Domain } from '@content/secplus.ts';
import { Icon } from '@/components/ui/icons';
import { courseIndex, lessonHref, moduleLabel, readyLessons } from '@/lib/content';
import { useProgress } from '@/lib/progress/store';
import { isDone } from '@/lib/progress/summary';

export function SecplusView({ domains }: { domains: Domain[] }) {
  const lessons = useProgress((s) => s.lessons);
  return (
    <div className="space-y-12">
      {domains.map((d) => {
        const covered = d.objectives.filter((o) => readyLessons.some((l) => l.secplus.includes(o.id) && isDone(lessons, l.id))).length;
        return (
          <section key={d.number} aria-labelledby={`d${d.number}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-6"><h2 id={`d${d.number}`} className="text-2xl">{d.number}. {d.title}</h2><p className="font-mono text-sm text-text-2">{d.weight}% of the exam</p></div>
            <p className="mt-1 mb-2 text-text-2">You have started on {covered} of {d.objectives.length} objectives.</p>
            <div className="mb-4 h-1.5 rounded-full bg-ink-2" aria-hidden="true"><div className="h-full rounded-full bg-signal" style={{ width: `${(covered / d.objectives.length) * 100}%` }} /></div>
            <ul className="divide-y divide-line border-y border-line">
              {d.objectives.map((o) => {
                const here = readyLessons.filter((l) => l.secplus.includes(o.id));
                const later = o.modules.filter((id) => !courseIndex.find((m) => m.id === id)!.lessons.every((l) => l.ready)).map((id) => moduleLabel(courseIndex.find((m) => m.id === id)!));
                return (
                  <li key={o.id} className="grid gap-x-6 gap-y-1.5 py-3.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
                    <p className="font-medium">{o.text}</p>
                    <div className="text-[0.97rem]">{here.map((l) => <Link key={l.id} href={lessonHref(l)} className="flex items-center gap-2 py-0.5 no-underline hover:underline"><Icon name={isDone(lessons, l.id) ? 'check' : 'arrow'} size={16} className={isDone(lessons, l.id) ? 'text-ok' : 'text-text-3'} />{l.title}</Link>)}{later.length > 0 && <p className="text-text-3">{here.length ? 'More' : 'Coming'} in {later.join(', ').toLowerCase()}</p>}</div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
