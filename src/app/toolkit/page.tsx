import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon, type IconName } from '@/components/ui/icons';

export const metadata: Metadata = { title: 'Job toolkit', description: 'Plan your study, collect your evidence, and prepare for interviews.' };

const groups: { title: string; tools: [string, IconName, string, string][] }[] = [
  { title: 'While you study', tools: [['planner', 'clock', 'Study planner', 'See when you finish, and save the dates to your calendar.'], ['portfolio', 'note', 'Portfolio', 'Write each piece, and download them as files for GitHub.'], ['skills', 'shield', 'Skills record', 'See how close you are to each job role.']] },
  { title: 'When you apply', tools: [['job-post', 'search', 'Job-post reader', 'Paste a post and see what you must prove.'], ['cv', 'person', 'CV builder', 'One clean page that puts evidence first.'], ['interview', 'briefcase', 'Interview practice', 'Answer aloud against the clock.']] },
];

export default function ToolkitPage() {
  return (
    <div className="mx-auto max-w-[62rem] px-4 py-10 sm:px-6 lg:py-14">
      <h1 className="text-[2.1rem] sm:text-[2.9rem]">Job toolkit</h1>
      <p className="mt-3 mb-10 max-w-[62ch] text-lg text-text-2">Six tools that turn what you learn into something an employer can see. Everything you write stays in this browser.</p>
      <div className="grid gap-12 md:grid-cols-2">{groups.map((g) => (
        <section key={g.title}><h2 className="mb-3 text-2xl">{g.title}</h2><ul className="divide-y divide-line border-y border-line">{g.tools.map(([slug, icon, name, what]) => (
          <li key={slug}><Link href={`/toolkit/${slug}/`} className="flex gap-4 py-4 no-underline hover:bg-ink-1"><Icon name={icon} size={24} className="mt-0.5 text-signal" /><span><span className="font-display text-lg font-semibold">{name}</span><span className="block text-text-2">{what}</span></span></Link></li>))}</ul></section>))}</div>
    </div>
  );
}
