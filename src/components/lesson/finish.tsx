'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Icon } from '@/components/ui/icons';
import { RichText } from '@/components/ui/rich-text';
import { findLesson, lessonHref, nextReady } from '@/lib/content';
import type { Question } from '@/lib/content/schema';
import { useProgress } from '@/lib/progress/store';
import { useStarted } from '@/lib/use-started';
import { Quiz } from './quiz';

export function LessonQuiz({ lesson, questions, cardIds }: { lesson: string; questions: Question[]; cardIds: string[] }) {
  const finishQuiz = useProgress((s) => s.finishQuiz);
  return (
    <Quiz questions={questions} onFinish={(score) => finishQuiz(lesson, score, cardIds)}
      passText={`Lesson finished. ${cardIds.length} cards are now in your daily review.`}
      failText="You need 4 of 5 to finish the lesson. Read the notes below, then try again." />
  );
}

export function MarkStarted({ lesson }: { lesson: string }) {
  const startLesson = useProgress((s) => s.startLesson);
  useEffect(() => startLesson(lesson), [lesson, startLesson]);
  return null;
}

export function Interview({ id, question, answer, points }: { id: string; question: string; answer: string; points: string[] }) {
  const saved = useProgress((s) => s.interview[id] ?? '');
  const setText = useProgress((s) => s.setText);
  const [shown, setShown] = useState(false);
  const started = useStarted();
  return (
    <div className="panel px-5 py-5">
      <label htmlFor={`i-${id}`} className="block max-w-[60ch] text-lg leading-snug font-medium">“{question}”</label>
      <p className="mt-1 text-text-2">Answer out loud in about one minute, or write it here first.</p>
      <textarea id={`i-${id}`} rows={4} readOnly={!started} value={saved} onChange={(e) => setText('interview', id, e.target.value)} className="field mt-3" />
      {shown ? (
        <div className="mt-4 max-w-[68ch] border-t border-line pt-4">
          <h3 className="mb-1.5 text-lg">One strong answer</h3>
          <p><RichText>{answer}</RichText></p>
          <h3 className="mt-5 mb-1.5 text-lg">What the interviewer listens for</h3>
          <ul className="space-y-1.5">{points.map((p) => <li key={p} className="flex gap-2"><Icon name="check" size={18} className="mt-1 text-ok" /><span><RichText>{p}</RichText></span></li>)}</ul>
        </div>
      ) : <button type="button" className="btn mt-3" onClick={() => setShown(true)}>Compare with a strong answer</button>}
    </div>
  );
}

export function Notes({ lesson }: { lesson: string }) {
  const text = useProgress((s) => s.notes[lesson] ?? '');
  const started = useStarted();
  const setText = useProgress((s) => s.setText);
  return (
    <div>
      <label htmlFor="notes" className="mb-2 block text-text-2">Write the one thing you want to remember. It saves as you type.</label>
      <textarea id="notes" rows={4} readOnly={!started} value={text} onChange={(e) => setText('notes', lesson, e.target.value)} className="field" />
    </div>
  );
}

export function NextLesson({ lesson }: { lesson: string }) {
  const done = useProgress((s) => Boolean(s.lessons[lesson]?.doneAt));
  const next = nextReady(lesson);
  const here = findLesson(lesson);
  return (
    <nav aria-label="Next lesson" className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
      <p className="flex items-center gap-2 text-text-2">{done ? <><Icon name="check" className="text-ok" />You finished this lesson.</> : 'Answer 4 of the 5 questions to finish this lesson.'}</p>
      {next
        ? <Link href={lessonHref(next)} className={`btn no-underline ${done ? 'btn-go' : ''}`}>Next: {next.title}<Icon name="arrow" size={18} /></Link>
        : here && <Link href="/course/" className="btn no-underline">Back to the course map<Icon name="arrow" size={18} /></Link>}
    </nav>
  );
}
