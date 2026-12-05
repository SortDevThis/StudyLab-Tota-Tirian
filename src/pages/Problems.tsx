import { useState } from "react";
import { format, Header, Panel, Source } from "../components/Shared";
import { MathExpression } from "../components/MathText";
import { formulas } from "../data/formulas";
import { problems } from "../data/problems";
import { parseNumber } from "../engines/study";
import type { Attempt } from "../engines/study";

const levels = ["Începător","Intermediar","Nivel de examen"];

export function Problems({ id, go, record, abandon }: {
  id:string; go:(path:string)=>void; record:(attempt:Attempt)=>void; abandon:(id:string,active:boolean)=>void;
}) {
  const problem=problems.find(p=>p.id===id)??problems[0];
  return <><Header title="Probleme practice">Rezolvă, deschide indiciile în ordine și verifică rezultatul.</Header>
    <div className="split"><Panel title="Alege o problemă">
      {levels.map((level,index)=><div key={level}><h3>{level}</h3><div className="selection">
        {problems.filter(p=>p.level===index+1).map(p=><button key={p.id} className={p===problem?"active":""}
          onClick={()=>go("probleme/"+p.id)}>{p.title}</button>)}</div></div>)}
    </Panel><ProblemBody key={problem.id} problem={problem} record={record} abandon={abandon}/></div>
  </>;
}

function ProblemBody({problem,record,abandon}:{
  problem:(typeof problems)[number];record:(attempt:Attempt)=>void;abandon:(id:string,active:boolean)=>void;
}) {
  const [variant,setVariant]=useState(0);
  const [answer,setAnswer]=useState("");
  const [hints,setHints]=useState(0);
  const [correct,setCorrect]=useState<boolean|null>(null);
  const [finished,setFinished]=useState(false);
  const formula=formulas.find(f=>f.id===problem.formula)!;
  const values=problem.variants[variant];
  const result=formula.calculate([...values]);
  const unit=problem.id==="masurare"?"bar":formula.unit;
  function verify() {
    const right=Math.abs(parseNumber(answer)-result.value)<=Math.max(0.00006,Math.abs(result.value)*.001);
    setCorrect(right);
    if(right){setFinished(true);abandon(problem.id,false);}else abandon(problem.id,true);
    record({id:"prob-"+problem.id+"-"+variant,concept:problem.id,kind:"num",answer,correct:right,mode:"problemă",at:Date.now()});
  }
  function newVariant() {
    if((answer||hints)&&!finished) abandon(problem.id,true);
    setAnswer("");setHints(0);setCorrect(null);setFinished(false);setVariant((variant+1)%problem.variants.length);
  }
  return <Panel title={problem.title}>
    <p>{levels[problem.level-1]} · Varianta {variant+1}/{problem.variants.length}</p>
    <p><strong>Cerință</strong> · {problem.ask} {formula.conditions}</p>
    <ul className="list">{formula.parameters.map((param,index)=><li key={param.name}>{param.label} · {param.name} = <strong>{format(values[index])}</strong> {problem.id==="masurare"&&index<2?"bar":param.unit}</li>)}</ul>
    <form className="question" onSubmit={event=>{event.preventDefault();if(!finished&&correct===null&&Number.isFinite(parseNumber(answer)))verify();}}>
      <label className="field">Rezultatul tău ({unit})<input inputMode="decimal" value={answer} disabled={finished} onChange={event=>{
        setAnswer(event.target.value);setCorrect(null);if(!answer&&event.target.value)abandon(problem.id,true);
      }}/></label>
      <div className="actions"><button type="submit" className="primary" disabled={finished||correct!==null||!Number.isFinite(parseNumber(answer))}>Verifică rezultatul</button>
        <button type="button" className="secondary" onClick={()=>{setHints(hints+1);if(!finished)abandon(problem.id,true);}} disabled={hints>=4}>{hints===3?"Vezi rezolvarea":"Indiciul următor"}</button></div>
    </form>
    {correct!==null&&<div className={"feedback "+(correct?"good":"bad")} aria-live="polite">
      <strong>{correct?"Corect":"Verifică din nou"}</strong><p>{correct?formula.interpretation:formula.trap}</p>
    </div>}
    {hints>=1&&<div className="feedback"><strong>1 · Conceptul</strong><p>{problem.idea}</p></div>}
    {hints>=2&&<div className="feedback"><strong>2 · Formula</strong><p className="math"><MathExpression latex={formula.expression} display/></p></div>}
    {hints>=3&&<div className="feedback"><strong>3 · Primul pas</strong><p>{problem.start}</p></div>}
    {(hints>=4||finished)&&<div className="feedback"><strong>Rezolvare</strong><p className="math"><MathExpression latex={result.substitution + " = " + format(result.value).replace(",", "{,}")} display/>Unitate · {unit}</p>
      <p>{result.steps} {formula.interpretation}</p><p>{formula.trap}</p></div>}
    <div className="actions"><button className="secondary" onClick={newVariant}>Altă variantă</button>
      {!finished&&<button className="text-button" onClick={()=>abandon(problem.id,true)}>Marchează pentru reluare</button>}</div>
    <Source value={formula.source}/>
  </Panel>;
}

