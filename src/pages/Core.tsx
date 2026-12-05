import { useEffect, useMemo, useState } from "react";
import { HeroDiagram } from "../components/HeroDiagram";
import { Header, Icon, Panel, Priority, Source } from "../components/Shared";
import { PracticeQuestion } from "../components/Question";
import { MathText } from "../components/MathText";
import { chapters, diagnosticIds, lessonById, lessons, questionById, questions, schedules } from "../data";
import type { Lesson, Question } from "../data";
import { EXAM_DAY, EXAM_DAY_END, fromAnswer, mastery, nextLesson, recentMistakes, shuffle } from "../engines/study";
import type { Attempt, Mode, Progress, Result } from "../engines/study";
import type { ReactNode } from "react";

type RecordAttempt = (attempt: Attempt) => void;

function ExamCountdown({ progress, onTime }: { progress: Progress; onTime: (time: number | null) => void }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(id);
  }, []);
  const deadline = progress.examTime ?? EXAM_DAY;
  const minutes = Math.max(0, Math.ceil((deadline - now) / 60000));
  const pad = (time: number) => String(time).padStart(2, "0");
  const count = minutes ? Math.floor(minutes/1440)+"z "+pad(Math.floor(minutes/60)%24)+"h "+pad(minutes%60)+"m" :
    now >= EXAM_DAY_END ? "Încheiat" : progress.examTime ? "Ora examenului" : "Ziua examenului";
  return <div className="exam-clock">
    <div><Icon name="clock" size={16}/> <span>Examen · 7 decembrie</span></div>
    <strong>{count}</strong>
    <details><summary>{progress.examTime ? "Schimbă ora" : "Ora neconfirmată"}</summary>
      <p className="muted">{progress.examTime ? "Ora locală a examenului." : "Numărătoarea folosește începutul zilei de 7 decembrie."}</p>
      <label className="field">Ora la București
        <input aria-label="Ora la București" type="time" value={progress.examTime ? new Date(progress.examTime+7200000).toISOString().slice(11,16) : ""}
          onChange={event => onTime(event.target.value ? Date.parse("2026-12-07T"+event.target.value+":00+02:00") : null)}/>
      </label>
      {progress.examTime && <button className="text-button" onClick={() => onTime(null)}>Șterge ora</button>}
    </details>
  </div>;
}

export function Dashboard({ progress, go, onTime }: { progress: Progress; go: (path: string) => void; onTime: (time: number | null) => void }) {
  const recommended = nextLesson(progress);
  const known = lessons.filter(lesson => mastery(progress, lesson.id) === "mastered");
  const weak = lessons.filter(lesson => mastery(progress, lesson.id) === "weak");
  const priority = lessons.filter(lesson => lesson.priority === "P0");
  const percentage = Math.round(100*priority.filter(lesson => known.includes(lesson)).length/priority.length);
  const last = progress.results.at(-1);
  const isSaturday = Date.now() < Date.parse("2026-12-06T00:00:00+02:00");
  const day = schedules[isSaturday ? 0 : 1];
  return <div className="dashboard">
    <div className="dashboard-top"><Header title="Panou de studiu"/>
      <ExamCountdown progress={progress} onTime={onTime}/></div>
    <section className="hero">
      <div className="hero-copy"><span className="eyebrow"><Icon name="bolt" size={15}/> Plan intensiv · 2 zile</span>
      <h2>Automatizări<br/>industriale</h2>
      <p>Învață prin scheme, experimente și probleme din cele patru capitole.</p>
      <div className="actions"><button className="primary hero-cta" onClick={() => go(progress.diagnostic ? "academia/"+recommended.id : "diagnostic")}>Începe pregătirea intensivă <Icon name="arrow" size={18}/></button>
      <a className="hero-link" href="/EXAM_MASTER.md" target="_blank" rel="noreferrer">Ghid de examen ↗</a></div></div>
      <HeroDiagram/>
    </section>
    <div className="metrics">
      <Metric title="Pregătire P0" icon="target" value={percentage+"%"} note={known.filter(lesson => priority.includes(lesson)).length+" din "+priority.length+" concepte confirmate"}/>
      <Metric title="Concepte stăpânite" icon="check" value={String(known.length)} note={"din "+lessons.length+" concepte"}/>
      <Metric title="De repetat" icon="repeat" value={String(weak.length)} note={weak.length ? weak.slice(0,2).map(lesson => lesson.title).join(" · ") : "Apar după primele exerciții"} onClick={() => go("greseli")}/>
      <Metric title="Ultimul test" icon="quiz" value={last ? last.right+"/"+last.total : "—"} note={last?.title ?? "Încearcă diagnosticul"} onClick={() => go(last ? "examen" : "diagnostic")}/>
    </div>
    <div className="dashboard-content">
      <section><div className="section-title"><h2>Capitolele materiei</h2><button className="text-button" onClick={() => go("academia")}>Vezi academia <Icon name="arrow" size={15}/></button></div>
      <div className="chapter-grid">{chapters.map(chapter => {
        const members = lessons.filter(lesson => lesson.chapter === chapter.id);
        const complete = members.filter(lesson => known.includes(lesson)).length;
        return <button className="chapter-card panel" key={chapter.id} onClick={() => go("academia/"+members[0].id)}>
          <div className="chapter-top"><span className={"chapter-icon "+chapter.color}>{chapter.icon}</span><Icon name="arrow" size={16}/></div>
          <strong>{chapter.title}</strong><span>{chapter.description}</span>
          <progress value={complete} max={members.length} aria-label={"Progres "+chapter.title}/><small>{complete}/{members.length} concepte</small>
        </button>;
      })}</div></section>
      <aside className="dashboard-aside">
        <Panel><div className="next-card"><span className="eyebrow">Următoarea lecție</span><Priority value={recommended.priority}/></div>
          <h2>{recommended.title}</h2><p>{recommended.goal}</p>
          <button className="text-button" onClick={() => go("academia/"+recommended.id)}>Deschide lecția <Icon name="arrow" size={16}/></button></Panel>
        <Panel title="Obiectivele sesiunii"><p className="muted">{day.title}</p>
          <ul className="agenda">{day.blocks.map(([duration, objective]) => <li key={objective}><Icon name="clock" size={15}/><span>{objective}<small>{duration}</small></span></li>)}</ul>
          <button className="text-button" onClick={() => go("plan")}>Vezi planul intensiv <Icon name="arrow" size={16}/></button></Panel>
      </aside>
    </div>
    {known.length>0&&<Panel title="Concepte confirmate"><div className="actions">{known.map(lesson=><button className="secondary small" key={lesson.id} onClick={()=>go("academia/"+lesson.id)}>{lesson.title}</button>)}</div></Panel>}
    <p className="fine-print">Progresul P0 reprezintă cunoștințe confirmate prin răspunsuri distincte, de tipuri diferite. Prioritățile sunt estimări bazate pe cursuri.</p>
  </div>;
}

function Metric({ title, icon, value, note, onClick }: { title: string; icon: Parameters<typeof Icon>[0]["name"]; value: string; note: string; onClick?: () => void }) {
  const body = <><span className="metric-title"><Icon name={icon} size={16}/>{title}</span><strong>{value}</strong><small>{note}</small></>;
  return onClick ? <button className="metric panel" onClick={onClick}>{body}</button> : <div className="metric panel">{body}</div>;
}

const practical: Record<string,string> = {
  transfer: "formule/feedback-dc", debit: "laborator/rt020", presiune: "laborator/rt030",
  termic: "laborator/rt040", concentratie: "formule/mix-steady", actionari: "laborator/rt050",
  masurare: "formule/loop-current", ierarhie: "scheme/hierarchy", digital: "formule/pid-step",
  identificare: "laborator/lags", coordonare: "scheme/hierarchy", turnare: "scheme/casting",
  rn: "scheme/rnsdf", rnsdf: "formule/cast-speed",
};
const statusText = { mastered: "Stăpânit", weak: "De repetat", practicing: "În lucru", new: "Nou" };

export function Academy({ id, go, progress, record, mark, renderDiagram, renderTest }: {
  id: string; go: (path: string) => void; progress: Progress; record: RecordAttempt;
  mark: (id: string, unclear: boolean) => void; renderDiagram: (id: string) => ReactNode; renderTest: (id: string) => ReactNode;
}) {
  const active = lessonById[id];
  return <><Header title="Academia">Parcurge lecțiile în ordinea prerechizitelor sau deschide un concept pentru recapitulare.</Header>
    <div className="academy split">
      <Panel title="Lecții">
        {chapters.map(chapter => <details className="lesson-group" key={chapter.id} open={!active || chapter.id === active.chapter}>
          <summary>{chapter.title}</summary><div className="selection">
            {lessons.filter(lesson => lesson.chapter === chapter.id).map(lesson => <button key={lesson.id}
              onClick={() => go("academia/"+lesson.id)} className={lesson.id === id ? "active" : ""}>
              {lesson.title}<span className={"status "+mastery(progress, lesson.id)}>{statusText[mastery(progress, lesson.id)]}</span>
            </button>)}</div>
        </details>)}
      </Panel>
      <div>{active ? <LessonBody key={active.id} lesson={active} go={go} progress={progress} record={record} mark={mark} diagram={renderDiagram(active.diagram)} renderTest={renderTest}/> :
        <Panel title="Traseul tău"><p>Poți începe cu testul de diagnostic sau cu modelarea unei bucle de reacție.</p>
        <div className="actions"><button className="primary" onClick={() => go("academia/"+nextLesson(progress).id)}>Deschide lecția recomandată</button>
        <button className="secondary" onClick={() => go("diagnostic")}>Deschide diagnosticul</button></div></Panel>}</div>
    </div>
  </>;
}

function LessonBody({ lesson, go, progress, record, mark, diagram, renderTest }: {
  lesson: Lesson; go: (path: string) => void; progress: Progress; record: RecordAttempt;
  mark: (id: string, unclear: boolean) => void; diagram: ReactNode; renderTest: (id: string) => ReactNode;
}) {
  const [help, setHelp] = useState(false);
  const [extra, setExtra] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const lessonQuestions = questions.filter(question => question.concept === lesson.id);
  const extraExample = lessonQuestions.find(question => question.kind === "num") ??
    lessonQuestions.find(question => question.kind === "oral") ?? lessonQuestions[0];
  useEffect(() => mark(lesson.id, false), [lesson.id]);
  return <article className="lesson">
    <Panel><div className="actions"><Priority value={lesson.priority}/><span className="muted">{lesson.chapter} · {statusText[mastery(progress, lesson.id)]}</span></div>
      <h2 className="lesson-title">{lesson.title}</h2><h3>Ce vei învăța</h3><p>{lesson.goal}</p>
      <h3>De ce contează</h3><p>{lesson.reason}</p>
      {!!lesson.prereqs.length && <div className="actions"><span className="muted">Prerechizite</span>{lesson.prereqs.map(id => <button className="secondary small" key={id}
        onClick={() => go("academia/"+id)}>{lessonById[id].title}</button>)}</div>}
      <h3>Pe înțelesul tău</h3><p><MathText text={lesson.simple}/></p>
      <h3>Exemplu intuitiv</h3><p><MathText text={lesson.extra}/></p>
      <div className="actions"><button className="secondary" onClick={() => {setHelp(!help); if (!help) mark(lesson.id, true);}}>Nu am înțeles</button>
      <button className="secondary" onClick={() => setExtra(!extra)}>Mai dă-mi un exemplu</button></div>
      {help && <div className="feedback"><p><MathText text={lesson.simple}/></p><p><strong>Poți porni de aici</strong> · <MathText text={lesson.exercise}/></p>{lesson.prereqs.map(id => <button className="text-button" key={id} onClick={() => go("academia/"+id)}>{lessonById[id].title} <Icon name="arrow" size={14}/></button>)}</div>}
      {extra && <div className="feedback"><strong>Aplică singur</strong><p>{extraExample.prompt}</p>
        <details><summary>Răspuns și explicație</summary><p>{extraExample.answer.replaceAll("~", " → ")}. {extraExample.explanation}</p></details><Source value={extraExample.source}/></div>}
    </Panel>
    <Panel title="Explicația tehnică"><p><MathText text={lesson.theory}/></p>{diagram}
      <h3>Formule și variabile</h3><p className="math"><MathText text={lesson.formula}/></p>
      <h3>Exemplu rezolvat</h3><p><MathText text={lesson.worked}/></p>
      <div className="actions"><button className="secondary" onClick={() => go(practical[lesson.id] ?? "laborator/"+lesson.diagram)}>Arată-mi practic</button>
        <button className="primary" onClick={() => setShowQuiz(!showQuiz)}>{showQuiz ? "Ascunde mini-testul" : "Verifică dacă am înțeles"}</button></div>
    </Panel>
    {showQuiz && <Panel title="Exercițiu și mini-test">
      <p><MathText text={lesson.exercise}/></p>
      <PracticeSession key={lesson.id} items={lessonQuestions} mode="lecție" record={record} renderDiagram={renderTest} />
    </Panel>}
    <Panel title="Răspuns de examen și rezumat"><p><MathText text={lesson.oral}/></p><p><strong>Ideea de reținut</strong> · <MathText text={lesson.summary}/></p>
      <Source value={lesson.source}/>
      <button className="primary" onClick={() => go("academia/"+nextLesson(progress, lesson.id).id)}>Următoarea lecție <Icon name="arrow" size={16}/></button></Panel>
  </article>;
}

export function PracticeSession({ items, mode, record, done, renderDiagram }: {
  items: Question[]; mode: Mode; record: RecordAttempt; done?: (right: number, total: number) => void;
  renderDiagram: (id: string) => ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [answers, update] = useState<boolean[]>([]);
  const question = items[index];
  if (!items.length) return <p className="muted">Alege alt filtru pentru a găsi întrebări.</p>;
  if (!question) return <div className="feedback good" role="status"><strong>Sesiune încheiată · {answers.filter(Boolean).length}/{items.length}</strong><p>Verifică în panou următoarea lecție recomandată și greșelile de repetat.</p></div>;
  const answered = answers[index] !== undefined;
  return <div className="session">
    <div className="question-top"><span>{index+1}/{items.length} · {question.chapter} · Nivel {question.difficulty}/3</span><Priority value={question.priority}/></div>
    <progress value={index+(answered ? 1 : 0)} max={items.length} aria-label="Progres sesiune"/>
    <PracticeQuestion key={question.id} question={question} onGrade={(answer, correct) => {update(previous => [...previous, correct]); record(fromAnswer(question, answer, correct, mode));}}>
      {question.diagram && renderDiagram(question.diagram)}
    </PracticeQuestion>
    {answered && <button className="secondary" onClick={() => {if (index+1 === items.length) done?.(answers.filter(Boolean).length, items.length); setIndex(index+1);}}>
      {index+1 === items.length ? "Încheie sesiunea" : "Următoarea întrebare"} <Icon name="arrow" size={16}/>
    </button>}
  </div>;
}

export function Quiz({ record, result, renderDiagram, initialReview }: {
  record: RecordAttempt; result: (result: Result) => void; renderDiagram: (id: string) => ReactNode; initialReview?: Question[];
}) {
  const [chapter, setChapter] = useState("all");
  const [priority, setPriority] = useState("all");
  const [kind, setKind] = useState("all");
  const [size, setSize] = useState(10);
  const [session, setSession] = useState<Question[] | null>(initialReview ?? null);
  const [version, setVersion] = useState(0);
  const filtered = useMemo(() => questions.filter(q => (chapter === "all" || q.chapter === chapter) && (priority === "all" || q.priority === priority) && (kind === "all" || q.kind === kind)), [chapter, priority, kind]);
  return <><Header title={initialReview ? "Recapitulare din greșeli" : "Quiz și active recall"}>{initialReview ? "Rezolvă încă o dată întrebările care au nevoie de atenție." : questions.length+" întrebări din cele patru capitole, cu explicații și pagini sursă."}</Header>
    {!initialReview && <Panel title="Configurează sesiunea"><div className="input-grid">
      <label className="field">Capitol<select value={chapter} onChange={e => setChapter(e.target.value)}><option value="all">Toate</option>{chapters.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
      <label className="field">Prioritate<select value={priority} onChange={e => setPriority(e.target.value)}><option value="all">Toate</option>{["P0","P1","P2"].map(p => <option key={p}>{p}</option>)}</select></label>
      <label className="field">Tip<select value={kind} onChange={e => setKind(e.target.value)}>
        <option value="all">Toate</option><option value="mc">Grilă</option><option value="tf">Adevărat/Fals</option><option value="short">Răspuns scurt / formulă</option>
        <option value="num">Calcul</option><option value="oral">Răspuns liber</option><option value="order">Ordonare</option><option value="match">Asociere</option>
      </select></label>
      <label className="field">Număr întrebări<select value={size} onChange={e => setSize(Number(e.target.value))}><option>5</option><option>10</option><option>20</option><option value="102">Toate</option></select></label>
      </div>
      <button className="primary" disabled={!filtered.length} onClick={() => {setSession(shuffle(filtered).slice(0,size)); setVersion(version+1);}}>Pornește quizul · {Math.min(filtered.length,size)} întrebări</button></Panel>}
    {session && <Panel><PracticeSession key={version} items={session} mode={initialReview ? "recapitulare" : "quiz"} record={record}
      renderDiagram={renderDiagram} done={(right,total) => result({title: initialReview ? "Recapitulare" : "Quiz", right, total, at: Date.now()})}/></Panel>}
  </>;
}

export function Diagnostic({ progress, record, complete, go, renderDiagram }: {
  progress: Progress; record: RecordAttempt; complete: (result: Result | null) => void; go: (path: string) => void;
  renderDiagram: (id: string) => ReactNode;
}) {
  const [begun, begin] = useState(false);
  return <><Header title="Test de diagnostic">Zece întrebări pentru a depista lacunele și a alege punctul de pornire.</Header>
    {begun ? <Panel><PracticeSession items={diagnosticIds.map(id => questionById[id])} mode="diagnostic" record={record}
      done={(right,total) => complete({title:"Diagnostic",right,total,at:Date.now()})} renderDiagram={renderDiagram}/></Panel> :
    <Panel><p>{progress.diagnostic === "done" ? "Ai deja un diagnostic. Îl poți relua sau poți continua traseul recomandat." : "Răspunde fără materiale. Aplicația folosește tipul și conceptul fiecărei întrebări pentru traseu."}</p>
    <div className="actions"><button className="primary" onClick={() => begin(true)}>Începe testul</button>
      <button className="secondary" onClick={() => {complete(null); go("academia/sar");}}>Începe de la zero</button></div></Panel>}
    {progress.diagnostic === "done" && <Panel title="Traseu recomandat"><p>{nextLesson(progress).goal}</p>
      <button className="primary" onClick={() => go("academia/"+nextLesson(progress).id)}>Învață · {nextLesson(progress).title}</button></Panel>}
  </>;
}

export function Mistakes({ progress, go }: { progress: Progress; go: (path: string) => void }) {
  const errors = recentMistakes(progress);
  const drill = errors.filter(error => questionById[error.id]);
  return <><Header title="Greșeli și remediere">Vezi ce ai de repetat și întoarce-te la exercițiile care au rămas dificile.</Header>
    <Panel title="Ultimele răspunsuri de corectat">
      {drill.length > 0 && <button className="primary" onClick={() => go("recap-erori")}>Recapitulează întrebările greșite</button>}
      {errors.length ? <ul className="list">{errors.map(error => <li key={error.id}><strong>{questionById[error.id]?.prompt ?? lessonById[error.concept]?.title}</strong>
        <p>Răspuns: {error.answer || "omis"} · {error.mode}</p><button className="text-button" onClick={() => go("academia/"+error.concept)}>Reia lecția <Icon name="arrow" size={15}/></button></li>)}</ul> : <p className="muted">Greșelile apar după verificarea unui răspuns.</p>}
    </Panel>
    <Panel title="Concepte și probleme de reluat"><ul className="list">
      {lessons.filter(lesson => mastery(progress,lesson.id) === "weak").map(lesson => <li key={lesson.id}><button className="text-button" onClick={() => go("academia/"+lesson.id)}>{lesson.title}</button></li>)}
      {progress.abandoned.map(id => <li key={id}><button className="text-button" onClick={() => go("probleme/"+id)}>Reia problema · {lessonById[id]?.title ?? id}</button></li>)}
    </ul>{!progress.abandoned.length && !lessons.some(lesson => mastery(progress,lesson.id) === "weak") && <p className="muted">Aici apar lecțiile marcate și exercițiile lăsate pentru mai târziu.</p>}</Panel>
  </>;
}

export function StudyPlan({ go }: { go: (path: string) => void }) {
  const [minutes, setMinutes] = useState(45);
  return <><Header title="Plan intensiv">5–6 decembrie · de la fundament la simularea examenului</Header>
    <div className="twocol">{schedules.map(day => <Panel key={day.title} title={day.title}>
      <ul className="agenda">{day.blocks.map(([duration, task]) => <li key={task}><Icon name="clock" size={16}/><span>{task}<small>{duration}</small></span></li>)}</ul></Panel>)}</div>
    <Panel title="Durata unei sesiuni"><div className="actions">{[25,45,60].map(size => <button key={size} className={size === minutes ? "primary" : "secondary"}
      onClick={() => setMinutes(size)}>{size} min</button>)}</div>
      <p>{minutes === 25 ? "5 min explicație, 13 min calcul, 7 min verificare. Pauză 5 min." : minutes === 45 ? "10 min exemplu, 20 min simulare, 15 min întrebări. Pauză 10 min." : "15 min înțelegere, 30 min aplicare, 15 min active recall. Pauză 10–15 min."}</p>
      <p>Dacă timpul scade, parcurge lecțiile P0 în ordinea recomandată și rezolvă o problemă din fiecare capitol. Rezervă aproximativ opt ore de somn.</p>
      <button className="primary" onClick={() => go("diagnostic")}>Începe cu diagnosticul <Icon name="arrow" size={16}/></button>
    </Panel></>;
}

