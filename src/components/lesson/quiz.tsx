'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { Icon } from '@/components/ui/icons';
import { RichText } from '@/components/ui/rich-text';
import { findLesson, lessonHref } from '@/lib/content';
import type { Question } from '@/lib/content/schema';
import { PASS } from '@/lib/progress/types';
import { useStarted } from '@/lib/use-started';

/**
 * One question at a time. Every option gets an explanation after answering,
 * because knowing why a wrong answer is wrong is half of the learning.
 */
export function Quiz({ questions, onFinish, exam, passText, failText }: {
  questions: Question[];
  onFinish: (score: number, missed: Question[]) => void;
  /** Exams hold the explanations back until the end. */
  exam?: boolean;
  passText: string;
  failText: string;
}) {
  const [at, setAt] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [picked, setPicked] = useState<number | null>(null);
  const started = useStarted();
  const [finished, setFinished] = useState(false);
  const heading = useRef<HTMLParagraphElement>(null);

  const question = questions[at]!;
  const checked = question.id in answers;
  const isRight = (q: Question) => q.choices[answers[q.id] ?? -1]?.correct ?? false;
  const right = questions.filter(isRight).length;
  const passed = right / questions.length >= PASS;

  const go = (index: number) => {
    setAt(index);
    setPicked(null);
    heading.current?.focus();
  };
  const finish = (all: Record<string, number>) => {
    const missed = questions.filter((q) => !q.choices[all[q.id] ?? -1]?.correct);
    setFinished(true);
    onFinish((questions.length - missed.length) / questions.length, missed);
  };
  const check = () => {
    if (picked === null) return;
    const all = { ...answers, [question.id]: picked };
    setAnswers(all);
    if (!exam) return;
    if (at + 1 < questions.length) go(at + 1);
    else finish(all);
  };
  const retry = () => {
    setAnswers({});
    setFinished(false);
    go(0);
  };

  if (finished) {
    const missed = questions.filter((q) => !isRight(q));
    return (
      <div className="panel">
        <div className={`px-5 py-5 ${passed ? 'bg-ok-soft' : 'bg-ink-2'}`} role="status">
          <p className="font-display text-2xl font-semibold">{right} of {questions.length} correct</p>
          <p className="mt-1">{passed ? passText : failText}</p>
        </div>
        {missed.length > 0 && (
          <div className="px-5 py-5">
            <h3 className="mb-3 text-lg">Worth another look</h3>
            <ul className="space-y-4">
              {missed.map((q) => {
                const lesson = q.lesson ? findLesson(q.lesson) : undefined;
                const good = q.choices.find((c) => c.correct)!;
                return (
                  <li key={q.id}>
                    <p className="font-medium"><RichText>{q.q}</RichText></p>
                    <p className="text-text-2"><RichText>{`${good.text}. ${good.why}`}</RichText></p>
                    {exam && lesson && <Link href={lessonHref(lesson)} className="link">Review: {lesson.title}</Link>}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <div className="border-t border-line px-5 py-4"><button type="button" className="btn" onClick={retry}><Icon name="restart" size={18} />Try again</button></div>
      </div>
    );
  }

  return (
    <div className="panel">
      <div className="flex items-center gap-4 border-b border-line px-5 py-3">
        <p ref={heading} tabIndex={-1} className="font-mono text-sm text-text-2 outline-none">Question {at + 1} of {questions.length}</p>
        <div className="flex flex-1 gap-1" aria-hidden="true">
          {questions.map((q, i) => (
            <span key={q.id} className={`h-1.5 flex-1 rounded-full ${q.id in answers ? (exam ? 'bg-text-3' : isRight(q) ? 'bg-ok' : 'bg-hostile') : i === at ? 'bg-signal' : 'bg-ink-3'}`} />
          ))}
        </div>
      </div>
      <fieldset key={question.id} className="px-5 py-5">
        <legend className="float-left mb-4 w-full text-lg leading-snug font-medium"><RichText>{question.q}</RichText></legend>
        <div className="clear-both space-y-2.5">
          {question.choices.map((choice, i) => {
            const mine = checked ? answers[question.id] === i : picked === i;
            const show = checked && !exam;
            const tone = show && choice.correct ? 'border-ok bg-ok-soft' : show && mine ? 'border-hostile bg-hostile-soft' : mine ? 'border-signal bg-signal-soft' : 'border-line-strong';
            return (
              <label key={i} className={`flex gap-3 rounded-sm border px-4 py-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-signal ${tone} ${checked ? 'cursor-default' : 'hover:bg-ink-2'}`}>
                <input type="radio" name={question.id} className="mt-1.5 size-4 shrink-0 accent-[var(--signal-fill)]" checked={mine} disabled={checked || !started} onChange={() => setPicked(i)} />
                <span>
                  <RichText>{choice.text}</RichText>
                  {show && (
                    <span className="mt-1 flex gap-1.5 text-[0.97rem] text-text-2">
                      <Icon name={choice.correct ? 'check' : 'cross'} size={18} className={`mt-0.5 ${choice.correct ? 'text-ok' : 'text-hostile'}`} />
                      <span><span className="sr-only">{choice.correct ? 'Correct. ' : 'Wrong. '}</span><RichText>{choice.why}</RichText></span>
                    </span>
                  )}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className="flex items-center gap-4 border-t border-line px-5 py-4">
        {!checked || exam
          ? <button type="button" className="btn btn-go" disabled={picked === null} onClick={check}>{exam ? (at + 1 < questions.length ? 'Next question' : 'Finish the exam') : 'Check'}</button>
          : at + 1 < questions.length
            ? <button type="button" className="btn btn-go" onClick={() => go(at + 1)}>Next question</button>
            : <button type="button" className="btn btn-go" onClick={() => finish(answers)}>See the result</button>}
        <p role="status" className="font-medium">{checked && !exam && (isRight(question) ? 'Correct.' : 'Not this time.')}</p>
      </div>
    </div>
  );
}
