import { useState } from "react";
import type { Question } from "../data";
import { grade, shuffle } from "../engines/study";
import { Source } from "./Shared";

export function AnswerField({ question, value, onChange, disabled }: { question: Question; value: string; onChange: (value: string) => void; disabled?: boolean }) {
  const [choices] = useState(() => question.kind === "tf" ? ["Adevărat", "Fals"] :
    question.kind === "mc" ? shuffle([question.answer, ...question.info.split("~")]) :
    shuffle(question.answer.split("~")));
  if (question.kind === "mc" || question.kind === "tf") {
    return <div className="choices" role="group" aria-label="Variante de răspuns">
      {choices.map(option => <button key={option} type="button" className={"choice " + (option === value ? "selected" : "")}
        onClick={() => onChange(option)} disabled={disabled} aria-pressed={option === value}>{option}</button>)}
    </div>;
  }
  if (question.kind === "order" || question.kind === "match") {
    const picked = value.split("~").filter(Boolean);
    return <div className="choices">
      <ol className="ordered">{picked.map(label => <li key={label}>{label}</li>)}</ol>
      <div className="actions">{choices.filter(label => !picked.includes(label)).map(label => <button className="secondary" type="button" key={label}
        onClick={() => onChange([...picked, label].join("~"))} disabled={disabled}>{label}</button>)}</div>
      {picked.length > 0 && !disabled && <button className="text-button" type="button" onClick={() => onChange("")}>Reia ordinea</button>}
    </div>;
  }
  if (question.kind === "oral") {
    return <label className="field">Ciorna răspunsului
      <textarea value={value} onChange={event => onChange(event.target.value)} disabled={disabled} rows={3} placeholder="Răspunde cu voce tare sau scrie ideile principale."/>
    </label>;
  }
  return <label className="field">Răspunsul tău
    <input value={value} onChange={event => onChange(event.target.value)} inputMode={question.kind === "num" ? "decimal" : "text"}
      disabled={disabled} placeholder={question.kind === "num" ? "Scrie numărul, fără unitate" : "Scrie răspunsul aici"}/>
  </label>;
}

export function answerReady(question: Question, value: string) {
  if (question.kind === "order" || question.kind === "match") return value.split("~").length === question.answer.split("~").length;
  return Boolean(value.trim()) || question.kind === "oral";
}

export function Feedback({ question, status, answer }: { question: Question; status: boolean | null; answer?: string }) {
  return <div className={"feedback " + (status === null ? "" : status ? "good" : "bad")} aria-live="polite">
    <strong>{status === null ? "Răspuns-model" : status ? "Corect" : "De revăzut"} </strong>
    <p>{question.answer.replaceAll("~", " → ")}</p>
    {answer && status === false && <p className="muted">Ai răspuns „{answer.replaceAll("~", " → ")}”.</p>}
    <p>{question.explanation}</p>
    <Source value={question.source}/>
  </div>;
}

export function PracticeQuestion({ question, onGrade, children }: { question: Question; onGrade: (answer: string, right: boolean) => void; children?: React.ReactNode }) {
  const [answer, setAnswer] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState<boolean | null>(null);
  function finish(right: boolean) {
    setScore(right);
    onGrade(answer, right);
  }
  return <form className="question" onSubmit={event => {
    event.preventDefault();
    if (revealed || !answerReady(question, answer)) return;
    const correct = grade(question, answer);
    setRevealed(true);
    // Short open answers can be valid even when they fall outside the fixed aliases.
    if (correct !== null && (correct || question.kind !== "short")) finish(correct);
  }}>
    <h3>{question.prompt}</h3>
    {children}
    <AnswerField question={question} value={answer} onChange={setAnswer} disabled={revealed}/>
    {!revealed && <button className="primary" type="submit" disabled={!answerReady(question, answer)}>{question.kind === "oral" ? "Compară cu răspunsul-model" : "Verifică răspunsul"}</button>}
    {revealed && <Feedback question={question} status={score} answer={answer}/>}
    {revealed && score === null && <div>
      <p className="muted">Acordă punctul dacă ai exprimat ideile esențiale din explicație, inclusiv printr-o formulare echivalentă.</p>
      <div className="actions"><button type="button" className="secondary" onClick={() => finish(true)}>Am acoperit ideile</button>
      <button type="button" className="secondary" onClick={() => finish(false)}>Mai am de repetat</button></div>
    </div>}
  </form>;
}

