import lessonData from "./lessons.json";
import c1 from "./questions-C1.json";
import c2 from "./questions-C2.json";
import c3 from "./questions-C3.json";
import c4 from "./questions-C4.json";

export const chapters = [
  { id: "C1", title: "Fundamentele reglării", description: "Modele, semnale, funcții de transfer și reacție", icon: "∿", color: "mint" },
  { id: "C2", title: "Procese industriale", description: "Regulatoare, bilanțuri și standurile GUNT RT", icon: "⎔", color: "blue" },
  { id: "C3", title: "Conducere numerică", description: "PID numeric, identificare și optimizare", icon: "⊞", color: "gold" },
  { id: "C4", title: "Turnare continuă", description: "Detecție neuronală, decizie fuzzy și PLC", icon: "◇", color: "rose" },
] as const;

export interface Lesson {
  id: string;
  chapter: string;
  priority: string;
  source: string;
  prereqs: string[];
  diagram: string;
  title: string;
  goal: string;
  simple: string;
  theory: string;
  formula: string;
  worked: string;
  exercise: string;
  oral: string;
  extra: string;
  reason: string;
  summary: string;
}

export type Kind = "mc" | "num" | "short" | "tf" | "oral" | "order" | "match";

export interface Question {
  id: string;
  concept: string;
  chapter: string;
  priority: string;
  source: string;
  difficulty: number;
  kind: Kind;
  prompt: string;
  answer: string;
  info: string;
  explanation: string;
  diagram?: string;
}

export const lessons = lessonData as Lesson[];
export const questions = [...c1, ...c2, ...c3, ...c4] as Question[];
export const lessonById = Object.fromEntries(lessons.map(lesson => [lesson.id, lesson]));
export const questionById = Object.fromEntries(questions.map(q => [q.id, q]));
export const diagnosticIds = ["sar-01", "transfer-02", "pt1-02", "pid-01", "nivel-02", "termic-03", "ierarhie-03", "digital-01", "turnare-02", "rnsdf-03"];

export const schedules = [
  { title: "Sâmbătă · 5 decembrie", blocks: [
    ["45 min", "Diagnostic, SAR și funcții de transfer"],
    ["60 min", "PT1, nivel I/PT1 și bilanțuri"],
    ["45 min", "P/PI/PID, debit, presiune și temperatură"],
    ["25 min", "Reproduce schemele și verifică formulele"],
  ] },
  { title: "Duminică · 6 decembrie", blocks: [
    ["45 min", "PID incremental, identificare și SC/DDC"],
    ["45 min", "Turnare continuă, fuzzy, RN–SDF și PLC"],
    ["60 min", "Examen pedagogic și corectare"],
    ["45 min", "Repară greșelile, apoi răspunde oral"],
  ] },
];

