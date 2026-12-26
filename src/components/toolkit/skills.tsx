'use client';

import { courseIndex, moduleLabel } from '@/lib/content';
import { useProgress } from '@/lib/progress/store';
import { isDone, moduleState } from '@/lib/progress/summary';
import { site } from '@/lib/site';
import { Icon } from '@/components/ui/icons';

/** Work roles by their names in the NICE Framework, with the modules that build towards them. */
const roles: [string, string, string[]][] = [
  ['Defensive Cybersecurity', 'The SOC analyst role in most job posts', ['m00', 'm01', 'm02', 'm03', 'm04', 'm10', 'm11', 't01']],
  ['Incident Response', 'Leads the work during an attack', ['m02', 'm04', 'm10', 'm12', 'm17']],
  ['Vulnerability Analysis', 'Finds weak points, close to penetration testing', ['m06', 'm08', 'm09', 't02']],
  ['Infrastructure Support', 'Runs firewalls, sensors, and other defences', ['m02', 'm03', 'm04', 'm13']],
  ['Security Control Assessment', 'Checks that rules and controls work, close to GRC', ['m06', 'm15', 't04']],
];

export function SkillsTool() {
  const s = useProgress();
  const finished = courseIndex.filter((m) => moduleState(m, s.lessons).state === 'done');
  const share = (ids: string[]) => { const all = courseIndex.filter((m) => ids.includes(m.id)).flatMap((m) => m.lessons); return all.filter((l) => isDone(s.lessons, l.id)).length / all.length; };
  const labs = Object.values(s.labs).filter((l) => l.doneAt).length;
  return (
    <div className="space-y-12">
      <section className="no-print" aria-labelledby="roles">
        <h2 id="roles" className="mb-1 text-2xl">How close you are to each role</h2><p className="mb-5 text-text-2">The share of its lessons that you have finished. Employers judge what you can show, so treat it as a guide.</p>
        <ul className="space-y-5">{roles.map(([name, what, ids]) => { const p = Math.round(share(ids) * 100); return <li key={name}><div className="flex items-baseline justify-between gap-4"><p><span className="font-medium">{name}</span> <span className="text-text-2 max-sm:block">{what}</span></p><p className="font-mono text-sm">{p}%</p></div><div className="mt-1.5 h-1.5 rounded-full bg-ink-2" aria-hidden="true"><div className="h-full rounded-full bg-signal" style={{ width: `${p}%` }} /></div></li>; })}</ul>
      </section>
      <section aria-labelledby="record">
        <div className="no-print mb-4 flex flex-wrap items-end justify-between gap-4"><div><h2 id="record" className="text-2xl">Completion record</h2><p className="mt-1 text-text-2">A printed list of what you finished. It is not an official certificate, and it says so.</p></div><button type="button" className="btn" onClick={() => print()}><Icon name="print" size={18} />Print the record</button></div>
        <article className="rounded-sm bg-white p-8 text-neutral-900 print:p-0">
          <p className="font-display text-lg font-semibold">{site.name}</p><p className="mt-4 text-[1.7rem] leading-tight font-semibold">{s.pledge?.name ?? 'Your name'}</p>
          <p className="mt-2">has finished {courseIndex.flatMap((m) => m.lessons).filter((l) => isDone(s.lessons, l.id)).length} lessons and {labs} hands-on labs.</p>
          {finished.length > 0 && <ul className="mt-5 space-y-2">{finished.map((m) => <li key={m.id}><span className="font-medium">{moduleLabel(m)}: {m.title}</span>, {m.hours} hours{s.exams[m.id]?.passedAt && `, exam ${Math.round(s.exams[m.id]!.best * 100)}%`}<span className="block text-neutral-700">{m.outcome}</span></li>)}</ul>}
          <p className="mt-6 border-t border-neutral-300 pt-3 text-sm text-neutral-700">This record was made by the learner in their own browser. It is not an accredited certificate. The work in the portfolio is the real proof.</p>
        </article>
      </section>
    </div>
  );
}
