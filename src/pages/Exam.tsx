import { useEffect, useMemo, useState } from "react";
import { AnswerField, Feedback, PracticeQuestion } from "../components/Question";
import { Exhibit } from "../components/Scheme";
import { format, Header, Icon, Panel, Priority } from "../components/Shared";
import { lessonById, questionById, questions } from "../data";
import { examPlans, fromAnswer, grade, makeExam, shuffle, useStored } from "../engines/study";
import type { Attempt, Progress, Result } from "../engines/study";

interface ExamRun {
  title: string;
  ends: number;
  ids: string[];
  responses: Record<string,string>;
  reviews: Record<string,boolean>;
  index: number;
  phase: "running" | "finished" | "saved";
}

export function Exam({go, record, complete, progress}:{
  go:(path:string)=>void; record:(attempt:Attempt)=>void; complete:(attempts:Attempt[], result:Result)=>void; progress:Progress;
}) {
  const [run,saveRun]=useStored<ExamRun|null>("studylab-exam-v1",null);
  const [minutes,setMinutes]=useState(examPlans.map(plan=>plan.minutes));
  const [now,setNow]=useState(Date.now);
  const [confirm,setConfirm]=useState(false);
  const [history,showHistory]=useState(false);
  const [oral,setOral]=useState(false);
  const [oralIndex,setOralIndex]=useState(0);
  const [oralReady,setOralReady]=useState(false);
  const [oralQuestions,updateOral]=useState(()=>shuffle(questions.filter(q=>q.kind==="oral")));
  useEffect(()=>{
    if(run?.phase!=="running") return;
    const interval=setInterval(()=>setNow(Date.now()),500);
    return ()=>clearInterval(interval);
  },[run?.phase]);
  useEffect(()=>{
    if(run?.phase==="running"&&now>=run.ends) saveRun({...run,phase:"finished"});
  },[now,run?.phase,run?.ends]);
  const items=run?.ids.flatMap(id=>questionById[id]?[questionById[id]]:[])??[];
  const assessment=items.map(question=>{
    const value=run?.responses[question.id]??"";
    const auto=grade(question,value);
    const needsReview=Boolean(value.trim())&&question.kind==="short"&&auto!==true;
    return {question,value,needsReview,correct:needsReview?run?.reviews[question.id]:auto===true};
  });
  const remaining=run?Math.max(0,Math.ceil((run.ends-now)/1000)):0;
  const score=assessment.filter(item=>item.correct).length;
  const pending=assessment.filter(item=>item.correct===undefined).length;
  const weak=useMemo(()=>[...new Set(assessment.filter(item=>item.correct===false).map(item=>item.question.concept))],[run]);
  function start(index:number) {
    const plan=examPlans[index];
    const mins=minutes[index];
    if(!Number.isInteger(mins)||mins<1||mins>120)return;
    const at=Date.now();
    saveRun({title:plan.title,ends:at+mins*60000,ids:makeExam(index).map(q=>q.id),responses:{},reviews:{},index:0,phase:"running"});
    setNow(at);setOral(false);setConfirm(false);
  }
  function nextOral() {
    if(oralIndex+1>=oralQuestions.length){updateOral(shuffle(oralQuestions));setOralIndex(0);}else setOralIndex(oralIndex+1);
    setOralReady(false);
  }
  const question=run&&items[run.index];
  return <><Header title="Simulator de examen">Modele pedagogice construite din suporturi. Formatul oficial al examenului nu apare în sursele disponibile.</Header>
    <div className="actions no-print"><button className="secondary" aria-pressed={history} onClick={()=>showHistory(!history)}>Istoricul testelor</button>
      <button className="secondary" aria-pressed={oral} onClick={()=>setOral(!oral)}>{oral?"Închide examenul oral":"Examen oral"}</button></div>
    {history&&<Panel title="Istoricul testelor">{progress.results.length?<ul className="list">{[...progress.results].reverse().map((entry,i)=><li key={entry.at+"-"+i}>
      {entry.title} · <strong>{entry.right}/{entry.total}</strong> · {new Intl.DateTimeFormat("ro-RO",{timeZone:"Europe/Bucharest",dateStyle:"short",timeStyle:"short"}).format(entry.at)}</li>)}</ul>:<p className="muted">Rezultatele testelor încheiate apar aici.</p>}</Panel>}
    {oral&&<Panel title="Examen oral"><p>Răspunde fără materiale. Compară cu baremul și evaluează dacă ai acoperit ideile cerute.</p>
      <PracticeQuestion key={oralQuestions[oralIndex].id+"-"+oralIndex} question={oralQuestions[oralIndex]} onGrade={(answer,right)=>{
        record(fromAnswer(oralQuestions[oralIndex],answer,right,"oral"));setOralReady(true);
      }}/>
      {oralReady&&<button className="secondary" onClick={nextOral}>Altă întrebare orală <Icon name="arrow" size={16}/></button>}
    </Panel>}
    {!run&&<div className="threecol">{examPlans.map((plan,index)=><Panel key={plan.title}>
      <p className="eyebrow">Examen {index+1}</p><h2>{plan.title}</h2><p>{plan.description}</p>
      <p className="muted">{plan.count} întrebări · câte un punct per întrebare</p>
      <label className="field">Durata în minute<input type="number" step={1} min={1} max={120} value={minutes[index]||""}
        onChange={e=>setMinutes(minutes.map((n,i)=>i===index?Number(e.target.value):n))}/></label>
      <button className="primary" disabled={!Number.isInteger(minutes[index])||minutes[index]<1||minutes[index]>120} onClick={()=>start(index)}>Pornește examenul</button>
    </Panel>)}</div>}
    {run?.phase==="running"&&question&&<Panel title={run.title}>
      <div className="question-top"><strong className="timer"><Icon name="clock" size={20}/> {Math.floor(remaining/60)}:{String(remaining%60).padStart(2,"0")}</strong>
        <span>Întrebarea {run.index+1}/{items.length}</span><Priority value={question.priority}/></div>
      <div className="exam-nav actions">{items.map((item,index)=><button key={item.id} className={run.index===index?"primary small":"secondary small"}
        onClick={()=>saveRun({...run,index})} aria-label={"Întrebarea "+(index+1)+(run.responses[item.id]?", răspuns dat":"")} title={run.responses[item.id]?"Răspuns introdus":"Fără răspuns"}>{run.responses[item.id]?"• ":""}{index+1}</button>)}</div>
      <h3>{question.prompt}</h3>
      {question.diagram&&<Exhibit key={question.diagram} id={question.diagram} test/>}
      <AnswerField key={question.id} question={question} value={run.responses[question.id]??""}
        onChange={value=>saveRun({...run,responses:{...run.responses,[question.id]:value}})}/>
      <div className="actions">
        <button className="secondary" disabled={run.index===0} onClick={()=>saveRun({...run,index:run.index-1})}>Înapoi</button>
        <button className="secondary" disabled={run.index+1>=items.length} onClick={()=>saveRun({...run,index:run.index+1})}>Următoarea</button>
        <button className="primary" onClick={()=>setConfirm(true)}>Predă examenul</button>
      </div>
      {confirm&&<div className="feedback"><p>Predă toate răspunsurile. Întrebările omise primesc zero puncte.</p><div className="actions">
        <button className="primary" onClick={()=>{saveRun({...run,phase:"finished"});setConfirm(false);}}>Confirmă predarea</button>
        <button className="secondary" onClick={()=>setConfirm(false)}>Continuă examenul</button></div></div>}
    </Panel>}
    {run&&run.phase!=="running"&&<>
      <Panel title={"Barem · "+run.title}><p><strong>{score}/{items.length} puncte</strong> · {format(score/items.length*100)}% {pending? "· "+pending+" răspuns(uri) deschis(e) de autoevaluat":""}</p>
        <p>Un punct pentru fiecare răspuns corect. Folosește modelul pentru formulările echivalente.</p>
        {weak.length>0&&<div className="actions">{weak.map(id=><button key={id} className="secondary" onClick={()=>go("academia/"+id)}>{lessonById[id].title}</button>)}</div>}
        {run.phase==="finished"?<button className="primary" disabled={pending>0} onClick={()=>{
          const at=Date.now();
          complete(assessment.map(item=>fromAnswer(item.question,item.value,item.correct===true,"examen")),
            {title:"Examen · "+run.title,right:score,total:items.length,at});
          saveRun({...run,phase:"saved"});
        }}>Salvează rezultatul</button>:<button className="primary" onClick={()=>saveRun(null)}>Alege o variantă nouă</button>}
      </Panel>
      <Panel title="Corectare și explicații">{assessment.map(({question,value,correct,needsReview},i)=><details key={question.id} open={correct===undefined}>
        <summary>{i+1}. {question.prompt} · {correct===undefined?"autoevaluare":correct?"1/1":"0/1"}</summary>
        <Feedback question={question} status={correct??null} answer={value}/>
        {needsReview&&correct===undefined&&<div className="actions"><button className="secondary" onClick={()=>saveRun({...run,reviews:{...run.reviews,[question.id]:true}})}>Formulare echivalentă</button>
          <button className="secondary" onClick={()=>saveRun({...run,reviews:{...run.reviews,[question.id]:false}})}>Răspuns incomplet</button></div>}
      </details>)}</Panel>
    </>}
  </>;
}

