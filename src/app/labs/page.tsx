import type { Metadata } from 'next';
import { LabIndex } from '@/components/labs/lab-index';
import { courseIndex } from '@/lib/content';
import { labMeta } from '@/lib/content/server';

export const metadata: Metadata = { title: 'Labs', description: 'Every lab in one place. All of them run in this browser.' };

export default function LabsPage() {
  const groups = courseIndex.map((m) => ({ id: m.id, title: m.title, labs: m.lessons.flatMap((l) => (l.lab ? [labMeta[l.lab]!] : [])).map(({ id, title, summary, minutes, engine }) => ({ id, title, summary, minutes, engine })) })).filter((g) => g.labs.length);
  return (
    <div className="mx-auto max-w-[62rem] px-4 py-10 sm:px-6 lg:py-14">
      <h1 className="text-[2.1rem] sm:text-[2.9rem]">Labs</h1>
      <p className="mt-3 mb-10 max-w-[62ch] text-lg text-text-2">Everything here runs in your browser, on pretend systems. Come back to any lab as often as you like.</p>
      <LabIndex groups={groups} />
    </div>
  );
}
