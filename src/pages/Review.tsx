import { useMemo, useState } from "react";
import { Exhibit } from "../components/Scheme";
import { Header, Icon, Panel, Source } from "../components/Shared";
import { MathText } from "../components/MathText";
import { lessonById, questionById, questions } from "../data";
import { recap } from "../data/review";
import { recentMistakes, reviewDue } from "../engines/study";
import type { Progress, Review } from "../engines/study";

const cards=questions
  .filter(q=>["short","oral","tf","mc"].includes(q.kind))
  .map(q=>({id:q.id,chapter:q.chapter,prompt:q.prompt,answer:q.answer,explanation:q.explanation,source:q.source,concept:q.concept,priority:q.priority}));
const ratings=["Nu știu","Greu","Bine","Foarte ușor"];

export function Flashcards({progress,save}: {progress:Progress;save:(id:string,review:Review)=>void}) {
  const [chapter,setChapter]=useState("all");
  const [force,setForce]=useState(false);
  const [exclude,setExclude]=useState<string[]>([]);
  const [flipped,flip]=useState(false);
  const [clock,setClock]=useState(Date.now);
  const [again,setAgain]=useState(0);
  const available=useMemo(()=>cards.filter(card=>chapter==="all"||card.chapter===chapter)
    .sort((a,b)=>(progress.reviews[a.id]?.due??0)-(progress.reviews[b.id]?.due??0)),[chapter,progress.reviews]);
  const scheduled=available.filter(card=>(progress.reviews[card.id]?.due??0)<=clock);
  const queue=force?available:scheduled;
  const card=queue.find(item=>!exclude.includes(item.id));
  const next=available.find(item=>(progress.reviews[item.id]?.due??0)>clock);
  return <><Header title="Flashcards">Răspunde din memorie, întoarce cardul și evaluează cât de ușor ți-a fost.</Header>
    <Panel><div className="actions align-end"><label className="field">Capitol<select value={chapter} onChange={e=>{
      setChapter(e.target.value);flip(false);setExclude([]);setClock(Date.now());setAgain(0);
    }}><option value="all">Toate</option>{["C1","C2","C3","C4"].map(ch=><option key={ch}>{ch}</option>)}</select></label>
    <button className="secondary" onClick={()=>{setForce(!force);flip(false);setExclude([]);setClock(Date.now());setAgain(0);}}>{force?"Doar programate":"Repetă și în avans"}</button>
    <button className="text-button" onClick={()=>{setClock(Date.now());setExclude([]);setAgain(0);flip(false);}}>Actualizează sesiunea</button></div>
      <p className="muted">{scheduled.length} de repetat acum · {available.length} în selecție{again?" · "+again+" repetate în sesiune":""}</p></Panel>
    {card?<Panel className="flashcard" key={card.id}><p className="eyebrow">{card.chapter} · {lessonById[card.concept].title}</p><h2>{card.prompt}</h2>
      {!flipped?<button className="primary" onClick={()=>flip(true)}>Întoarce cardul</button>:<>
        <div className="feedback"><strong>{card.answer}</strong><p>{card.explanation}</p><Source value={card.source}/></div>
        <div className="actions">{ratings.map((rating,index)=><button className={index<2?"secondary":"primary"} key={rating} onClick={()=>{
          const now=Date.now();save(card.id,{rating:index,due:reviewDue(index,now,progress.examTime)});flip(false);setClock(now);
          setExclude(exclude.concat(card.id));setAgain(again+1);
        }}>{rating}</button>)}</div>
      </>}
    </Panel>:<Panel title="Ai încheiat selecția"><p>{next?"Următoarea repetare programată: "+new Intl.DateTimeFormat("ro-RO",{timeZone:"Europe/Bucharest",dateStyle:"short",timeStyle:"short"}).format(progress.reviews[next.id].due)+".":"Poți alege alt capitol sau poți actualiza sesiunea."}</p></Panel>}
  </>;
}

export function LastMinute({progress,go}:{progress:Progress;go:(path:string)=>void}) {
  const [minutes,setMinutes]=useState(15);
  const visible=recap.slice(0,minutes===15?6:minutes===30?10:recap.length);
  const misses=recentMistakes(progress).filter(item=>lessonById[item.concept]?.priority==="P0"&&questionById[item.id]).slice(0,minutes===15?2:minutes===30?5:12);
  return <div className="lesson"><Header title="Recapitulare de ultim moment">Fișă P0 · {minutes} minute înainte de examen</Header>
    <div className="actions no-print">{[15,30,60].map(size=><button key={size} className={size===minutes?"primary":"secondary"} onClick={()=>setMinutes(size)}>{size} min</button>)}
      <button className="secondary" onClick={()=>window.print()}>Imprimă / salvează PDF</button></div>
    <Panel title="Traseu rapid">
      <p>{minutes===15?"5 min buclă și modele, 5 min calcule, 5 min RN–SDF și două răspunsuri din memorie.":minutes===30?"10 min buclă și modele, 10 min reglare și PID numeric, 10 min ierarhie, RN–SDF și erorile proprii.":"15 min scheme, 15 min bilanțuri, 15 min control numeric, 10 min RN–SDF și 5 min greșeli."}</p>
      <div className="twocol">{visible.map(item=><div className="recap-item" key={item.title}><h3>{item.title}</h3><p><MathText text={item.text}/></p><Source value={item.source}/></div>)}</div>
    </Panel>
    <Panel title="Scheme din memorie"><p className="no-print">Ascunde etichetele, urmărește semnalul și numește blocurile.</p>
      <Exhibit id="sar"/>{minutes>=30&&<Exhibit id="rnsdf"/>}{minutes===60&&<Exhibit id="cascade"/>}</Panel>
    <Panel title="Răspunsuri pentru remediere">{misses.length?<ul className="list">{misses.map(error=>{
      const q=questionById[error.id];return <li key={error.id}><strong>{q.prompt}</strong><p>Răspuns · {q.answer.replaceAll("~"," → ")}. {q.explanation}</p><Source value={q.source}/></li>;
    })}</ul>:<p className="muted">Întrebările P0 ratate în sesiuni apar aici.</p>}
      <button className="text-button" onClick={()=>go("greseli")}>Toate greșelile <Icon name="arrow" size={16}/></button>
    </Panel>
  </div>;
}

