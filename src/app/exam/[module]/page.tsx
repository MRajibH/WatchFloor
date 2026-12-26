import type { Metadata } from 'next';
import Link from 'next/link';
import { Exam } from '@/components/exam/exam';
import { courseIndex, findModule, moduleHref } from '@/lib/content';
import { examExtras, lessonData } from '@/lib/content/server';

type Props = { params: Promise<{ module: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => courseIndex.filter((m) => m.examReady).map((m) => ({ module: m.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Exam: ${findModule((await params).module)!.title}` };
}

export default async function ExamPage({ params }: Props) {
  const mod = findModule((await params).module)!;
  const lessons = mod.lessons.map((l) => lessonData[l.id]!);
  return (
    <div className="mx-auto max-w-[52rem] px-4 py-10 sm:px-6 lg:py-14">
      <Link href={moduleHref(mod)} className="link">Back to {mod.title}</Link>
      <h1 className="mt-4 mb-6 text-[2.1rem] sm:text-[2.6rem]">Exam: {mod.title}</h1>
      <Exam moduleId={mod.id} title={mod.title} questions={[...(examExtras[mod.id] ?? []), ...lessons.flatMap((l) => l.questions)]} lessons={lessons.map((l) => ({ id: l.id, cardIds: l.cards.map((c) => c.id) }))} />
    </div>
  );
}
