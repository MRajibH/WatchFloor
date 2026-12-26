import { jobReadyModuleIds, modules, parts } from '../../../content/course.ts';

export type Stage = { title: string; hours: number; start: Date; end: Date };
export type StudyPlan = { stages: Stage[]; weeks: number; finish: Date; applyFrom: Date; exam: Date; totalHours: number };

const REVIEW_HOURS = 65;
const DAY = 86_400_000;
const parse = (iso: string) => new Date(`${iso}T00:00:00Z`);
export const isoDay = (d: Date): string => d.toISOString().slice(0, 10);

/** Spreads the job-ready path over the weeks. Review time is shared out evenly, because it happens every day. */
export function makePlan(startIso: string, hoursPerWeek: number): StudyPlan {
  const start = parse(startIso);
  const lessonHours = modules.filter((m) => jobReadyModuleIds.includes(m.id)).reduce((n, m) => n + m.hours, 0);
  const totalHours = lessonHours + REVIEW_HOURS;
  const stretch = totalHours / lessonHours;
  const after = (hours: number) => new Date(start.getTime() + Math.round((hours * stretch * 7) / hoursPerWeek) * DAY);
  let used = 0;
  const stages = parts.map((p) => {
    const hours = modules.filter((m) => m.part === p.number && jobReadyModuleIds.includes(m.id)).reduce((n, m) => n + m.hours, 0);
    const stage = { title: p.number === 7 ? 'Go pro: the SOC track' : p.title, hours, start: after(used), end: new Date(after(used + hours).getTime() - DAY) };
    used += hours;
    return stage;
  });
  const finish = stages.at(-1)!.end;
  const length = finish.getTime() - start.getTime();
  const at = (share: number) => new Date(start.getTime() + Math.round((length * share) / DAY) * DAY);
  return { stages, weeks: Math.ceil(totalHours / hoursPerWeek), finish, applyFrom: at(0.725), exam: at(0.875), totalHours };
}

const escape = (t: string) => t.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');

/** A calendar file that Google, Apple, and Outlook can open. */
export function makeCalendar(plan: StudyPlan, now: Date): string {
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, '');
  const day = (d: Date) => isoDay(d).replace(/-/g, '');
  const events = [
    ...plan.stages.map((s) => ({ on: s.start, what: `Study: ${s.title}`, note: `${s.hours} hours, until ${isoDay(s.end)}` })),
    { on: plan.applyFrom, what: 'Start applying for jobs', note: 'Your portfolio already has enough pieces to show.' },
    { on: plan.exam, what: 'Target date for the Security+ exam', note: 'Book it when practice exams go well.' },
    { on: plan.finish, what: 'Job-ready path finished', note: 'Well done.' },
  ];
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Watchfloor//Study plan//EN', 'CALSCALE:GREGORIAN',
    ...events.flatMap((e, i) => ['BEGIN:VEVENT', `UID:watchfloor-${i}-${day(e.on)}@study-plan`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${day(e.on)}`, `DTEND;VALUE=DATE:${day(new Date(e.on.getTime() + DAY))}`, `SUMMARY:${escape(e.what)}`, `DESCRIPTION:${escape(e.note)}`, 'END:VEVENT']),
    'END:VCALENDAR'].join('\r\n') + '\r\n';
}
