import type { InboxLab, Message } from '../../../content/labs/types.ts';

/** What the learner said about one message. It counts as it was when the decision was made. */
export type Judged = { verdict: string; marked: string[] };

/** The signs that decide the case and were not marked. */
export const missed = (m: Message, marked: string[]) => m.clues.filter((c) => c.key && !marked.includes(c.id));
/** Harmless things that were marked as a warning. */
export const falseAlarms = (m: Message, marked: string[]) => m.clues.filter((c) => !c.sign && marked.includes(c.id));

/** Goals in the order of the lab file: judge all, judge well, find the signs, accuse nobody wrongly. */
export function inboxGoals(lab: InboxLab, judged: Record<string, Judged>): string[] {
  const [all, well, signs, fair] = lab.goals.map((g) => g.id);
  if (!lab.messages.every((m) => judged[m.id])) return [];
  const met = [all!];
  if (lab.messages.filter((m) => judged[m.id]!.verdict === m.verdict).length >= lab.passMark) met.push(well!);
  if (lab.messages.every((m) => !missed(m, judged[m.id]!.marked).length)) met.push(signs!);
  if (lab.messages.every((m) => !falseAlarms(m, judged[m.id]!.marked).length)) met.push(fair!);
  return met;
}
