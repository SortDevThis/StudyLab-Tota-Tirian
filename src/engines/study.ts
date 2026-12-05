import { useState } from "react";
import { lessons, questions } from "../data";
import type { Lesson, Question } from "../data";

export const EXAM_DAY = Date.parse("2026-12-07T00:00:00+02:00");
export const EXAM_DAY_END = Date.parse("2026-12-08T00:00:00+02:00");

export type Mode = "quiz" | "lecție" | "diagnostic" | "examen" | "oral" | "recapitulare" | "problemă" | "calculator" | "laborator" | "schemă";
export interface Attempt {
  id: string;
  concept: string;
  kind: string;
  correct: boolean;
  mode: Mode;
  at: number;
  answer: string;
}
export interface Result {
  title: string;
  right: number;
  total: number;
  at: number;
}
export interface Review {
  due: number;
  rating: number;
}
export interface Progress {
  attempts: Attempt[];
  results: Result[];
  viewed: string[];
  unclear: string[];
  abandoned: string[];
  reviews: Record<string, Review>;
  diagnostic: "done" | "zero" | null;
  examTime: number | null;
}
export const initialProgress: Progress = {
  attempts: [], results: [], viewed: [], unclear: [], abandoned: [], reviews: {}, diagnostic: null, examTime: null,
};

export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) as T : initial;
    } catch {
      return initial;
    }
  });
  const [saved, setSaved] = useState(true);
  function save(next: T | ((previous: T) => T)) {
    setValue(previous => {
      const result = next instanceof Function ? next(previous) : next;
      try {
        localStorage.setItem(key, JSON.stringify(result));
      } catch {
        queueMicrotask(() => setSaved(false));
      }
      return result;
    });
  }
  return [value, save, saved] as const;
}

export function shuffle<T>(input: readonly T[], random = Math.random): T[] {
  const items = [...input];
  for (let index = items.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [items[index], items[other]] = [items[other], items[index]];
  }
  return items;
}

export function normalize(value: string) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()
    .replace(/[−–]/g, "-").replace(/\s+/g, " ").trim().replace(/[.!?]$/, "");
}

export function parseNumber(value: string) {
  const clean = value.trim().replace(/−/g, "-").replace(",", ".");
  return clean && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(clean) ? Number(clean) : NaN;
}

export function grade(question: Question, answer: string): boolean | null {
  if (question.kind === "oral") return null;
  if (question.kind === "num") {
    const numeric = parseNumber(answer);
    return Number.isFinite(numeric) && Math.abs(numeric - Number(question.answer)) <= (Number(question.info) || 0.000001) + 1e-10;
  }
  if (question.kind === "order" || question.kind === "match") return answer === question.answer;
  if (question.kind === "short") {
    const canonical = (value: string) => normalize(value).replace(/[()·*\s]/g, "");
    return [question.answer, ...question.info.split("~").filter(Boolean)].some(value => canonical(value) === canonical(answer));
  }
  return normalize(answer) === normalize(question.answer);
}

export function fromAnswer(question: Question, answer: string, correct: boolean, mode: Mode): Attempt {
  return { id: question.id, concept: question.concept, kind: question.kind, answer, correct, mode, at: Date.now() };
}

export function addAttempts(progress: Progress, attempts: Attempt[]): Progress {
  const next = { ...progress, attempts: [...progress.attempts, ...attempts].slice(-2500) };
  const checked = new Set(attempts.filter(attempt => attempt.correct).map(attempt => attempt.concept));
  next.unclear = progress.unclear.filter(id => !checked.has(id) || mastery({...next, unclear: []}, id) !== "mastered");
  return next;
}

export function mastery(progress: Progress, id: string): "mastered" | "weak" | "practicing" | "new" {
  const recent = progress.attempts.filter(a => a.concept === id).slice(-8);
  const latest = [...new Map(recent.map(a => [a.id, a])).values()];
  const right = latest.filter(a => a.correct);
  if (progress.unclear.includes(id) || (recent.length && !recent.at(-1)?.correct)) return "weak";
  if (right.length >= 2 && new Set(right.map(a => a.kind)).size >= 2 && right.length / latest.length >= 0.67) return "mastered";
  return recent.length || progress.viewed.includes(id) ? "practicing" : "new";
}

export function nextLesson(progress: Progress, after?: string): Lesson {
  const sorted = [...lessons].sort((a, b) => a.priority.localeCompare(b.priority));
  const pending = sorted.filter(lesson => mastery(progress, lesson.id) !== "mastered");
  const ready = pending.filter(lesson => lesson.prereqs.every(id => mastery(progress, id) === "mastered"));
  const pool = ready.length ? ready : pending.length ? pending : sorted;
  const priority = pool[0].priority;
  const focused = pool.filter(lesson => lesson.priority === priority);
  return focused.find(lesson => lesson.id !== after && mastery(progress, lesson.id) === "weak") ??
    focused.find(lesson => lesson.id !== after) ?? focused[0];
}

export function recentMistakes(progress: Progress): Attempt[] {
  const latest = new Map<string, Attempt>();
  progress.attempts.forEach(attempt => latest.set(attempt.id, attempt));
  return [...latest.values()].filter(attempt => !attempt.correct).sort((a, b) => b.at - a.at);
}

export function reviewDue(rating: number, now: number, examTime: number | null) {
  const planned = now + [7, 25, 100, 360][rating] * 60_000;
  const deadline = examTime ?? EXAM_DAY;
  if (now >= deadline) return planned;
  const remaining = deadline - now;
  return Math.min(planned, now + Math.max(1000, remaining * [0.12, 0.25, 0.48, 0.75][rating]), deadline);
}

export const examPlans = [
  { title: "Fundamente", description: "SAR, procese, PID numeric și lanțul RN–SDF.", minutes: 25, count: 8 },
  { title: "Nivel mediu", description: "Interpretare, bilanțuri și algoritmi numerici.", minutes: 35, count: 12 },
  { title: "Examen complet", description: "Toate capitolele, de la scheme la optimizare.", minutes: 50, count: 18 },
];

export function makeExam(level: number, random = Math.random): Question[] {
  const eligible = questions.filter(q => q.kind !== "oral" && (level === 0 ? q.priority === "P0" : level === 1 ? q.priority !== "P2" : true));
  const selected: Question[] = [];
  function pick(predicate: (question: Question) => boolean, count = 1) {
    selected.push(...shuffle(eligible.filter(q => !selected.some(s => s.id === q.id) && predicate(q)), random).slice(0, count));
  }
  pick(q => Boolean(q.diagram));
  pick(q => q.kind === "num", level + 1);
  pick(q => q.kind === "short");
  if (level > 0) pick(q => q.kind === "order" || q.kind === "match");
  for (const chapter of ["C1", "C2", "C3", "C4"]) {
    if (!selected.some(q => q.chapter === chapter)) pick(q => q.chapter === chapter);
  }
  pick(() => true, examPlans[level].count - selected.length);
  return shuffle(selected, random);
}

