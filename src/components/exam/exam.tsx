'use client';

import { useState } from 'react';
import { Quiz } from '@/components/lesson/quiz';
import { Icon } from '@/components/ui/icons';
import type { Question } from '@/lib/content/schema';
import { random } from '@/lib/engines/random';
import { useProgress } from '@/lib/progress/store';

const SIZE = 15;

export function Exam({ moduleId, title, questions, lessons }: { moduleId: string; title: string; questions: Question[]; lessons: { id: string; cardIds: string[] }[] }) {
  const finishExam = useProgress((s) => s.finishExam);
  const record = useProgress((s) => s.exams[moduleId]);
  const [paper, setPaper] = useState<Question[] | null>(null);

  const draw = () => {
    const r = random(Math.floor(Math.random() * 2 ** 31));
    // Exam-only questions first, so that memorised lesson questions are never enough.
    const own = r.shuffle(questions.filter((q) => !q.lesson)).slice(0, 7);
    const rest = r.shuffle(questions.filter((q) => q.lesson)).slice(0, SIZE - own.length);
    setPaper(r.shuffle([...own, ...rest]).map((q) => ({ ...q, choices: r.shuffle(q.choices) })));
  };

  if (!paper) {
    return (
      <div className="panel px-5 py-6">
        <ul className="mb-6 max-w-[60ch] space-y-2">
          <li>{SIZE} questions, chosen new each time from {questions.length}.</li>
          <li>You need 80%, which is 12 right answers.</li>
          <li>Explanations come at the end, as in a real exam.</li>
          <li>If you pass, every lesson in “{title}” counts as finished, and its cards join your daily review.</li>
        </ul>
        {record && <p className="mb-5 flex items-center gap-2">{record.passedAt ? <Icon name="check" className="text-ok" /> : <Icon name="clock" className="text-signal" />}Your best result so far: {Math.round(record.best * 100)}% in {record.tries} {record.tries === 1 ? 'try' : 'tries'}.</p>}
        <button type="button" className="btn btn-go" onClick={draw}>Start the exam</button>
      </div>
    );
  }
  return (
    <>
      <Quiz key={paper.map((q) => q.id).join()} exam questions={paper} onFinish={(score) => finishExam(moduleId, score, lessons)}
        passText={`You passed. “${title}” is now marked as finished.`} failText="You need 12 right answers. Look at the notes below, review those lessons, and come back in a day or two." />
      <button type="button" className="btn btn-quiet mt-4 -ml-4" onClick={() => setPaper(null)}>Leave this exam and get new questions</button>
    </>
  );
}
