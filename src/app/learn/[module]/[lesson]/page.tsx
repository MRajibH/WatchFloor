import type { Metadata } from 'next';
import { Interview, LessonQuiz, MarkStarted, NextLesson, Notes } from '@/components/lesson/finish';
import { LessonLink } from '@/components/lesson/blocks';
import { LessonRail } from '@/components/lesson/rail';
import { RichText } from '@/components/ui/rich-text';
import { findModule, moduleLabel, readyLessons } from '@/lib/content';
import { lessonBody, lessonData } from '@/lib/content/server';

type Props = { params: Promise<{ module: string; lesson: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => readyLessons.map((l) => ({ module: l.module.slug, lesson: l.slug }));

async function load({ params }: Props) {
  const { module: moduleSlug, lesson: slug } = await params;
  const mod = findModule(moduleSlug)!;
  const id = mod.lessons.find((l) => l.slug === slug)!.id;
  return { mod, lesson: lessonData[id]! };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lesson } = await load(props);
  return { title: lesson.title, description: lesson.summary };
}

export default async function LessonPage(props: Props) {
  const { mod, lesson } = await load(props);
  const Body = await lessonBody(lesson.id);
  const headings = [...lesson.headings, { id: 'check', text: 'Check yourself' }];

  return (
    <div className="mx-auto max-w-[84rem] lg:grid lg:grid-cols-[18rem_minmax(0,1fr)]">
      <LessonRail moduleId={mod.id} current={lesson.id} headings={headings} />
      <MarkStarted lesson={lesson.id} />
      <article className="min-w-0 px-4 pt-8 sm:px-6 lg:border-l lg:border-line lg:py-12 lg:pl-14" data-pagefind-body>
        <header className="max-w-[52rem]">
          <p className="font-mono text-sm text-text-2">{moduleLabel(mod)}, lesson {lesson.number} of {mod.lessons.length}, about {lesson.minutes} minutes</p>
          <h1 className="mt-3 text-[2.1rem] sm:text-[2.9rem]" data-pagefind-meta="title">{lesson.title}</h1>
          <p className="mt-4 max-w-[60ch] text-xl leading-relaxed text-text-2">{lesson.summary}</p>
          <div className="mt-7 border-y border-line py-5">
            <h2 className="mb-2 font-sans text-base font-semibold [font-stretch:100%]">After this lesson you can</h2>
            <ul className="space-y-1.5">{lesson.objectives.map((o) => <li key={o} className="flex gap-3"><span aria-hidden="true" className="mt-[0.72em] h-0.5 w-4 shrink-0 bg-signal" /><span><RichText>{o}</RichText></span></li>)}</ul>
          </div>
        </header>

        <div className="lesson-body mt-10 max-w-[60rem]"><Body /></div>

        <div className="mt-16 max-w-[52rem] space-y-14">
          <section aria-labelledby="check" data-pagefind-ignore>
            <h2 id="check" className="mb-2 text-[1.7rem]">Check yourself</h2>
            <p className="mb-5 max-w-[62ch] text-text-2">Answer from memory first. Trying to remember is what makes it stay.</p>
            <LessonQuiz lesson={lesson.id} questions={lesson.questions} cardIds={lesson.cards.map((c) => c.id)} />
          </section>
          <section aria-labelledby="interview" data-pagefind-ignore>
            <h2 id="interview" className="mb-4 text-[1.7rem]">Interview practice</h2>
            <Interview id={lesson.id} question={lesson.interview.q} answer={lesson.interview.a} points={lesson.interview.points} />
          </section>
          <section aria-labelledby="notes-title" data-pagefind-ignore>
            <h2 id="notes-title" className="mb-3 text-[1.7rem]">Your notes</h2>
            <Notes lesson={lesson.id} />
          </section>
          <details data-pagefind-ignore className="border-t border-line pt-4">
            <summary className="font-medium">Sources and further reading</summary>
            <ul className="mt-3 space-y-1.5">{lesson.sources.map((s) => <li key={s.url}><LessonLink href={s.url} className="link">{s.title}</LessonLink></li>)}</ul>
            <p className="mt-3 text-text-3">Checked on {lesson.checked}.</p>
          </details>
          <NextLesson lesson={lesson.id} />
        </div>
      </article>
    </div>
  );
}
