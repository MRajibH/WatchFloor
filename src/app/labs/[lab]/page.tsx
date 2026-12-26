import type { Metadata } from 'next';
import Link from 'next/link';
import { LabPanel } from '@/components/labs/lab';
import { allLessons, lessonHref } from '@/lib/content';
import { labMeta } from '@/lib/content/server';

type Props = { params: Promise<{ lab: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(labMeta).map((lab) => ({ lab }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lab = labMeta[(await params).lab]!;
  return { title: `Lab: ${lab.title}`, description: lab.summary };
}

export default async function LabPage({ params }: Props) {
  const lab = labMeta[(await params).lab]!;
  const lesson = allLessons.find((l) => l.lab === lab.id);
  return (
    <div className="mx-auto max-w-[72rem] px-4 py-8 sm:px-6">
      <p className="mb-5 flex flex-wrap gap-x-6"><Link href="/labs/" className="link">All labs</Link>{lesson && <Link href={lessonHref(lesson)} className="link">Lesson: {lesson.title}</Link>}</p>
      <LabPanel meta={lab} level="h1" />
    </div>
  );
}
