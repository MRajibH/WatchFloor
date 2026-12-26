import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { dayKey, newCard } from './due.ts';
import { type CardProgress, type Cv, DATA_VERSION, PASS, type Planner, type ProgressData, STORAGE_KEY, type Settings, dataSchema, emptyData } from './types.ts';

type Actions = {
  startLesson(id: string): void;
  /** Saves a quiz result. Passing finishes the lesson and adds its cards to the daily review. */
  finishQuiz(id: string, score: number, cardIds: string[]): void;
  meetGoal(lab: string, goal: string, allGoals: string[]): void;
  countHint(lab: string): void;
  resetLab(lab: string): void;
  saveCard(id: string, card: CardProgress): void;
  finishExam(module: string, score: number, lessons: { id: string; cardIds: string[] }[]): void;
  setText(kind: 'notes' | 'portfolio' | 'interview', id: string, text: string): void;
  setSettings(change: Partial<Settings>): void;
  setPlanner(planner: Planner | null): void;
  setPledge(name: string): void;
  setCv(cv: Cv): void;
  replaceAll(data: ProgressData): void;
  clearAll(): void;
};

export type ProgressStore = ProgressData & Actions;

const nowhere = { getItem: () => null, setItem: () => {}, removeItem: () => {} };

export const useProgress = create<ProgressStore>()(
  persist(
    (set) => {
      const active = (s: ProgressData, now: number) => ({ days: { ...s.days, [dayKey(now)]: (s.days[dayKey(now)] ?? 0) + 1 } });
      const addCards = (s: ProgressData, ids: string[], now: number) => {
        const cards = { ...s.cards };
        for (const id of ids) cards[id] ??= newCard(now);
        return cards;
      };
      return {
        ...emptyData(),
        startLesson: (id) =>
          set((s) => (s.lessons[id]?.startedAt ? s : { lessons: { ...s.lessons, [id]: { ...s.lessons[id], startedAt: Date.now() } } })),
        finishQuiz: (id, score, cardIds) =>
          set((s) => {
            const now = Date.now();
            const old = s.lessons[id] ?? {};
            const passed = score >= PASS;
            return {
              ...active(s, now),
              lessons: {
                ...s.lessons,
                [id]: { ...old, best: Math.max(old.best ?? 0, score), tries: (old.tries ?? 0) + 1, ...(passed && !old.doneAt ? { doneAt: now } : {}) },
              },
              ...(passed ? { cards: addCards(s, cardIds, now) } : {}),
            };
          }),
        meetGoal: (lab, goal, allGoals) =>
          set((s) => {
            const old = s.labs[lab] ?? { goals: [], hints: 0 };
            if (old.goals.includes(goal)) return s;
            const now = Date.now();
            const goals = [...old.goals, goal];
            const finished = allGoals.every((g) => goals.includes(g));
            return { ...active(s, now), labs: { ...s.labs, [lab]: { ...old, goals, ...(finished && !old.doneAt ? { doneAt: now } : {}) } } };
          }),
        countHint: (lab) =>
          set((s) => {
            const old = s.labs[lab] ?? { goals: [], hints: 0 };
            return { labs: { ...s.labs, [lab]: { ...old, hints: old.hints + 1 } } };
          }),
        // Starting again clears the goals but keeps the record that it was once finished.
        resetLab: (lab) =>
          set((s) => {
            const old = s.labs[lab];
            return old ? { labs: { ...s.labs, [lab]: { ...old, goals: [] } } } : s;
          }),
        saveCard: (id, card) => set((s) => ({ ...active(s, Date.now()), cards: { ...s.cards, [id]: card } })),
        finishExam: (module, score, lessons) =>
          set((s) => {
            const now = Date.now();
            const old = s.exams[module] ?? { best: 0, tries: 0 };
            const passed = score >= PASS;
            const next = { ...s.lessons };
            if (passed) for (const { id } of lessons) next[id] = { ...next[id], doneAt: next[id]?.doneAt ?? now };
            return {
              ...active(s, now),
              exams: { ...s.exams, [module]: { best: Math.max(old.best, score), tries: old.tries + 1, ...(old.passedAt || passed ? { passedAt: old.passedAt ?? now } : {}) } },
              ...(passed ? { lessons: next, cards: addCards(s, lessons.flatMap((x) => x.cardIds), now) } : {}),
            };
          }),
        setText: (kind, id, text) =>
          set((s) => {
            const next = { ...s[kind] };
            if (text.trim()) next[id] = text;
            else delete next[id];
            return { [kind]: next };
          }),
        setSettings: (change) => set((s) => ({ settings: { ...s.settings, ...change } })),
        setPlanner: (planner) => set({ planner }),
        setPledge: (name) => set({ pledge: { name: name.trim(), at: Date.now() } }),
        setCv: (cv) => set({ cv }),
        replaceAll: (data) => set(data),
        clearAll: () => set((s) => ({ ...emptyData(), settings: s.settings })),
      };
    },
    {
      name: STORAGE_KEY,
      version: DATA_VERSION,
      storage: createJSONStorage(() => (typeof window === 'undefined' ? nowhere : window.localStorage)),
      partialize: (s): ProgressData => dataOnly(s),
      // Saved data is checked on the way in too. One bad record must not lock someone out.
      merge: (saved, current) => {
        const parsed = dataSchema.safeParse({ ...emptyData(), ...(typeof saved === 'object' ? saved : {}) });
        return parsed.success ? { ...current, ...parsed.data } : { ...current, ...salvage(saved) };
      },
    },
  ),
);

/** Keeps every part of damaged data that is still valid. */
export function salvage(saved: unknown): Partial<ProgressData> {
  if (typeof saved !== 'object' || saved === null) return {};
  const out: Record<string, unknown> = {};
  for (const [key, schema] of Object.entries(dataSchema.shape)) {
    const part = schema.safeParse((saved as Record<string, unknown>)[key]);
    if (part.success) out[key] = part.data;
  }
  return out as Partial<ProgressData>;
}

export function dataOnly(s: ProgressData): ProgressData {
  const { lessons, labs, cards, exams, notes, portfolio, interview, days, settings, planner, pledge, cv } = s;
  return { lessons, labs, cards, exams, notes, portfolio, interview, days, settings, planner, pledge, cv };
}
