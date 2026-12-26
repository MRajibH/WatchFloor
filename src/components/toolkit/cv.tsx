'use client';

import { Icon } from '@/components/ui/icons';
import { useProgress } from '@/lib/progress/store';
import type { Cv } from '@/lib/progress/types';

const empty: Cv = { name: '', headline: '', contact: '', summary: '', skills: '', projects: '', experience: '', education: '' };
const fields: [keyof Cv, string, string, number][] = [
  ['name', 'Name', '', 1], ['headline', 'Headline', 'Junior SOC analyst', 1], ['contact', 'Contact', 'Email, city, GitHub, LinkedIn. No full address, no photo, no date of birth.', 1],
  ['summary', 'Two sentences about you', 'What you can do now, and what you are looking for.', 3],
  ['projects', 'Projects', 'One per line. What you did, how, and the result: “Found a password spraying attack in 240 sign-ins with a Python script (github.com/…)”.', 6],
  ['skills', 'Skills', 'One group per line: “Networks: Wireshark, DNS, subnetting”. Only what you could explain in an interview.', 4],
  ['experience', 'Work experience', 'Any job counts. Write what you improved: “Trained 6 new colleagues on the till system”.', 5], ['education', 'Education and certificates', 'Newest first.', 3],
];
const weak: [RegExp, string][] = [[/\b(hard-?working|passionate|motivated|team player|rock ?star|ninja)\b/i, 'Words such as “motivated” prove nothing. Replace them with something you did.'], [/\b(responsible for|helped with|worked on)\b/i, '“Responsible for” hides what you achieved. Begin with a verb: found, built, fixed, wrote.']];

export function CvTool() {
  const cv = useProgress((s) => s.cv) ?? empty;
  const setCv = useProgress((s) => s.setCv);
  const all = Object.values(cv).join('\n');
  const tips = [...weak.filter(([re]) => re.test(all)).map(([, t]) => t), ...(cv.projects && !/\d/.test(cv.projects) ? ['Add a number to at least one project. “240 sign-ins” is stronger than “many sign-ins”.'] : []), ...(cv.projects && !/github|http|www|gitlab/i.test(all) ? ['Link to your work, so that a reader can check it.'] : []), ...(all.length > 3400 ? ['This is getting long. One page is enough for a first job.'] : [])];
  const block = (title: string, text: string, bullets = true) => text.trim() && <section className="mt-5"><h3 className="border-b border-current pb-1 font-sans text-base">{title}</h3>{bullets ? <ul className="mt-2 list-disc space-y-1 pl-5">{text.split('\n').filter((l) => l.trim()).map((l, i) => <li key={i}>{l}</li>)}</ul> : <p className="mt-2">{text}</p>}</section>;

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <form className="no-print space-y-5" onSubmit={(e) => e.preventDefault()}>
        {fields.map(([id, label, hint, rows]) => (
          <div key={id}><label htmlFor={`cv-${id}`} className="block font-medium">{label}</label>{hint && <p id={`cv-${id}-h`} className="mb-1.5 text-[0.95rem] text-text-2">{hint}</p>}
            {rows === 1 ? <input id={`cv-${id}`} className="field" aria-describedby={hint ? `cv-${id}-h` : undefined} value={cv[id]} onChange={(e) => setCv({ ...cv, [id]: e.target.value })} /> : <textarea id={`cv-${id}`} rows={rows} className="field" aria-describedby={hint ? `cv-${id}-h` : undefined} value={cv[id]} onChange={(e) => setCv({ ...cv, [id]: e.target.value })} />}</div>
        ))}
        {tips.length > 0 && <div className="panel px-5 py-4" role="status"><p className="mb-2 font-semibold">To make it stronger</p><ul className="space-y-1.5">{tips.map((t) => <li key={t} className="flex gap-2"><Icon name="hint" size={18} className="mt-1 text-signal" />{t}</li>)}</ul></div>}
      </form>
      <div>
        <button type="button" className="btn btn-go no-print mb-4" onClick={() => print()}><Icon name="print" size={18} />Print, or save as PDF</button>
        <article aria-label="Preview of your CV" className="min-h-[40rem] rounded-sm bg-white p-8 text-[0.95rem] leading-relaxed text-neutral-900 print:min-h-0 print:p-0">
          <h2 className="font-display! text-[1.9rem]">{cv.name || 'Your name'}</h2><p className="text-lg text-neutral-700">{cv.headline || 'Junior SOC analyst'}</p><p className="mt-1 text-neutral-700">{cv.contact}</p>
          {block('Summary', cv.summary, false)}{block('Projects', cv.projects)}{block('Skills', cv.skills)}{block('Experience', cv.experience)}{block('Education and certificates', cv.education)}
        </article>
      </div>
    </div>
  );
}
