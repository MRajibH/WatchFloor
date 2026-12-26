'use client';

import { useState } from 'react';
import { saveFile } from '@/components/shell/settings-dialog';
import { Icon } from '@/components/ui/icons';
import { useProgress } from '@/lib/progress/store';
import { isoDay, makeCalendar, makePlan } from '@/lib/toolkit/plan';

const show = (d: Date) => d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export function PlannerTool() {
  const saved = useProgress((s) => s.planner);
  const setPlanner = useProgress((s) => s.setPlanner);
  const [today] = useState(() => isoDay(new Date()));
  const planner = saved ?? { start: today, hoursPerWeek: 10, target: 'SOC analyst' };
  const plan = makePlan(planner.start, planner.hoursPerWeek);
  const change = (x: Partial<typeof planner>) => setPlanner({ ...planner, ...x });

  return (
    <div className="space-y-8">
      <form className="panel grid gap-5 px-5 py-5 sm:grid-cols-3" onSubmit={(e) => e.preventDefault()}>
        <div><label htmlFor="start" className="mb-1 block font-medium">Start date</label><input id="start" type="date" className="field" value={planner.start} onChange={(e) => e.target.value && change({ start: e.target.value })} /></div>
        <div><label htmlFor="hours" className="mb-1 block font-medium">Hours a week: {planner.hoursPerWeek}</label><input id="hours" type="range" min={2} max={40} value={planner.hoursPerWeek} onChange={(e) => change({ hoursPerWeek: Number(e.target.value) })} className="scrub mt-2 w-full" style={{ '--at': `${((planner.hoursPerWeek - 2) / 38) * 100}%` } as React.CSSProperties} /></div>
        <div><label htmlFor="target" className="mb-1 block font-medium">Job you aim for</label><input id="target" className="field" maxLength={80} value={planner.target} onChange={(e) => change({ target: e.target.value })} /></div>
      </form>
      <div role="status"><p className="font-display text-[1.7rem] leading-tight font-semibold">You finish around {show(plan.finish)}.</p><p className="mt-1.5 text-text-2">That is {plan.weeks} weeks, with {plan.totalHours} hours of lessons, labs, and review.</p></div>
      {planner.hoursPerWeek > 25 && <p className="flex gap-2 text-signal"><Icon name="alert" className="mt-0.5" />More than 25 hours a week is hard to keep up for months. Plan a free week now and then.</p>}
      <ol className="border-y border-line">
        {plan.stages.map((s) => <li key={s.title} className="grid gap-x-6 border-b border-line py-3 last:border-0 sm:grid-cols-[minmax(0,1fr)_auto_4rem]"><span className="font-medium">{s.title}</span><span className="text-text-2">{show(s.start)} to {show(s.end)}</span><span className="font-mono text-sm text-text-2 sm:text-right">{s.hours} h</span></li>)}
      </ol>
      <ul className="space-y-2"><li className="flex gap-2.5"><Icon name="briefcase" className="mt-0.5 text-signal" /><span>Start to apply from {show(plan.applyFrom)}. Do not wait until everything is finished.</span></li><li className="flex gap-2.5"><Icon name="check" className="mt-0.5 text-signal" /><span>Aim for the Security+ exam around {show(plan.exam)}, if you want to take it.</span></li></ul>
      <button type="button" className="btn btn-go" onClick={() => { setPlanner(planner); saveFile('watchfloor-study-plan.ics', makeCalendar(plan, new Date()), 'text/calendar'); }}><Icon name="download" size={18} />Save the dates for my calendar</button>
      <p className="text-text-3">Some modules are still being written. The dates assume that each one is ready when you reach it.</p>
    </div>
  );
}
