import type { Metadata } from 'next';
import Link from 'next/link';
import { LessonRows } from '@/components/map/module-list';
import { Icon } from '@/components/ui/icons';
import { courseIndex, findModule, moduleLabel } from '@/lib/content';

type Props = { params: Promise<{ module: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => courseIndex.map((m) => ({ module: m.slug }));
const load = async ({ params }: Props) => findModule((await params).module)!;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const mod = await load(props);
  return { title: mod.title, description: mod.outcome };
}

export default async function ModulePage(props: Props) {
  const mod = await load(props);
  const ready = mod.lessons.filter((l) => l.ready).length;
  return (
    <div className="mx-auto max-w-[62rem] px-4 py-10 sm:px-6 lg:py-14">
      <p className="font-mono text-sm text-text-2">{moduleLabel(mod)}, {mod.lessons.length} lessons, {mod.hours} hours</p>
      <h1 className="mt-3 text-[2.1rem] sm:text-[2.9rem]">{mod.title}</h1>
      <p className="mt-4 max-w-[60ch] text-xl leading-relaxed text-text-2">{mod.outcome}</p>
      {ready < mod.lessons.length && <p className="mt-6 flex gap-3 rounded-sm border border-line-strong bg-ink-1 px-4 py-3"><Icon name="clock" className="mt-0.5 text-signal" />{ready ? `${ready} of ${mod.lessons.length} lessons are ready as a preview. The others are being written.` : 'This module is planned. Its lessons are being written.'}</p>}
      <h2 className="mt-10 mb-3 text-2xl">Lessons</h2>
      <LessonRows mod={mod} />
      <div className="mt-10 grid gap-8 sm:grid-cols-2">
        <section><h2 className="text-xl">Your portfolio piece</h2><p className="mt-2 font-medium">{mod.portfolio.title}</p><p className="mt-1 text-text-2">{mod.portfolio.brief}</p><Link href="/toolkit/portfolio/" className="link mt-3 inline-block">Open the portfolio</Link></section>
        <section><h2 className="text-xl">Module exam</h2>{mod.examReady
          ? <><p className="mt-2 text-text-2">15 questions, and you need 80%. If you know this already, pass the exam to mark the whole module as finished.</p><Link href={`/exam/${mod.slug}/`} className="btn mt-4">Take the exam<Icon name="arrow" size={18} /></Link></>
          : <p className="mt-2 text-text-2">The exam opens when all lessons of this module are ready.</p>}</section>
      </div>
    </div>
  );
}
