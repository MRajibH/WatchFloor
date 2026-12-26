import type { Metadata } from 'next';
import { facts } from '@content/facts.ts';
import { LessonLink, TableScroll } from '@/components/lesson/blocks';

export const metadata: Metadata = { title: 'Facts and dates', description: 'Every number, version, and exam code in the course, with its source and the day it was checked.' };

export default function SourcesPage() {
  return (
    <div className="mx-auto max-w-[72rem] px-4 py-10 sm:px-6 lg:py-14">
      <h1 className="text-[2.1rem] sm:text-[2.9rem]">Facts and dates</h1>
      <div className="mt-3 mb-8 max-w-[64ch] space-y-3 text-lg text-text-2">
        <p>Security changes quickly, and old courses mislead people. So every number, version, and exam code in this course is kept here, once, with its source and the day it was checked.</p>
        <p className="text-base">Where the source is a news article that quotes someone else, the source column says so. Job figures describe US companies and small samples.</p>
      </div>
      <div className="lesson-body"><TableScroll>
        <thead><tr><th>Fact</th><th>Value</th><th>Source</th><th>Checked</th></tr></thead>
        <tbody>{Object.entries(facts).map(([id, f]) => <tr key={id} id={id} className="target:bg-signal-soft"><td>{f.what}</td><td className="font-medium whitespace-nowrap">{f.value}</td><td><LessonLink href={f.url} className="link">{f.source}</LessonLink></td><td className="font-mono text-sm whitespace-nowrap">{f.checked}</td></tr>)}</tbody>
      </TableScroll></div>
    </div>
  );
}
