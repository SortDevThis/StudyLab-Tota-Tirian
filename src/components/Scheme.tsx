import { useId, useState } from "react";
import { diagrams } from "../data/diagrams";
import type { Scheme, Signal } from "../data/diagrams";
import { Chart, palette } from "./Chart";
import { Panel, Source } from "./Shared";
import { shuffle } from "../engines/study";
import type { Attempt } from "../engines/study";

const half = 57;
function geometry(scheme: Scheme, link: Signal) {
  const a=scheme.blocks[link.from], b=scheme.blocks[link.to];
  if (link.route==="vertical") return {d:`M${a.x} ${a.y-19}V${b.y+22}`,x:a.x+16,y:(a.y+b.y)/2};
  if (link.route==="below" && a.y===b.y) {
    const y= a.x-b.x > 500 ? 217 : 147;
    return {d:`M${a.x} ${a.y+19}V${y}H${b.x}V${b.y+22}`,x:(a.x+b.x)/2,y:y-5};
  }
  if (link.route==="below") {
    const mid=a.y>b.y ? a.y+29 : b.y;
    const endY=a.y>b.y ? b.y+22 : b.y;
    const endX=a.y>b.y ? b.x : b.x+half+4;
    return {d:`M${a.x} ${a.y+19}V${mid}H${endX}V${endY}`,x:(a.x+endX)/2,y:mid-5};
  }
  if (link.route==="above") {
    const mid=Math.min(a.y,b.y) - (a.y>b.y ? 29 : -28);
    return {d:`M${a.x} ${a.y+(a.y>b.y?-19:19)}V${mid}H${b.x}V${a.y>b.y? b.y-22:b.y-22}`,x:(a.x+b.x)/2,y:mid-4};
  }
  return { d:`M${a.x+half} ${a.y}H${b.x-half-4}`, x:(a.x+b.x)/2, y:a.y-23 };
}

export function Schematic({ scheme, hidden=false, active=null, focus=null, moving=false, onPick }: {
  scheme: Scheme; hidden?: boolean; active?: number | null; focus?: number | null; moving?: boolean; onPick?: (i: number)=>void;
}) {
  const marker = useId();
  return <div className="diagram-scroll"><svg className="diagram" viewBox="0 0 792 235" role="group" aria-label={scheme.title}>
    <defs><marker id={marker} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="m1 1 6 3-6 3" fill="none" stroke="#87c7c1"/></marker></defs>
    {scheme.signals.map((link,index) => {
      const arrow=geometry(scheme,link);
      return <g key={index}><path d={arrow.d} fill="none" className="signal" markerEnd={`url(#${marker})`}/>
        {moving && <path d={arrow.d} fill="none" className="signal moving"/>}
        {link.label && <text x={arrow.x} y={arrow.y} className="signal-label" textAnchor="middle">{link.label}</text>}
      </g>;
    })}
    {scheme.blocks.map((block,i) => {
      const name=focus===i ? "?" : hidden ? String(i+1) : block.name;
      return <g key={block.name} className={"diagram-node "+(active===i||focus===i?"picked":"")}
        role={onPick?"button":undefined} tabIndex={onPick?0:undefined} aria-label={hidden || focus===i ? "Bloc "+(i+1) : block.name}
        onClick={onPick ? ()=>onPick(i) : undefined} onKeyDown={onPick ? event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();onPick(i);}}:undefined}>
        <rect x={block.x-half} y={block.y-19} width={half*2} height={38} rx={8}/><text x={block.x} y={block.y+4} textAnchor="middle">{name}</text>
      </g>;
    })}
  </svg></div>;
}

export function Exhibit({ id, test=false }: { id: string; test?: boolean }) {
  const [picked, setPicked] = useState<number|null>(null);
  const [hidden, setHidden] = useState(false);
  const [moving, setMoving] = useState(false);
  if (id==="response") {
    const points=Array.from({length:121},(_,i)=>({t:i/20,y:1-Math.exp(-i/20)}));
    return <Chart xLabel="t [s]" yLabel="Δy" series={[
      {name:test?"Curbă verde":"PT1",color:palette.y,points},
      {name:test?"Curbă albastră":"Integrator I",color:palette.r,points:points.map(p=>({t:p.t,y:p.t/4.5}))}
    ]}/>;
  }
  const scheme = diagrams[id];
  if (!scheme) return null;
  if (test) return <Schematic scheme={scheme} hidden/>;
  return <div className="exhibit"><h3>{scheme.title}</h3>
    <div className="actions no-print"><button className="secondary small" onClick={()=>{setHidden(!hidden);setPicked(null);}} aria-pressed={hidden}>{hidden?"Arată etichetele":"Ascunde etichetele"}</button>
      <button className="secondary small" onClick={()=>setMoving(!moving)} aria-pressed={moving}>{moving?"Oprește semnalele":"Urmărește semnalele"}</button></div>
    <Schematic scheme={scheme} onPick={setPicked} active={picked} hidden={hidden} moving={moving}/>
    <p className="diagram-info no-print" aria-live="polite">{picked===null?"Alege un bloc pentru a citi rolul său.":hidden?"Bloc "+(picked+1)+" · "+scheme.blocks[picked].role:scheme.blocks[picked].name+" · "+scheme.blocks[picked].role}</p>
  </div>;
}

export function SchemeExercise({ scheme, slug, record }: {scheme: Scheme; slug: string; record: (attempt: Attempt)=>void}) {
  const [mode,setMode]=useState<"completare"|"reconstrucție"|"examen">("completare");
  const [answers,pick]=useState<number[]>([]);
  const [choices,reshuffle]=useState(()=>shuffle(scheme.order));
  const [correct,graded]=useState<boolean|null>(null);
  const ordered=mode==="reconstrucție";
  const length=ordered?scheme.order.length:1;
  function reset(newMode=mode) {setMode(newMode);pick([]);reshuffle(shuffle(scheme.order));graded(null);}
  function add(i: number) {pick(ordered?[...answers,i]:[i]);}
  function verify() {
    const answer=ordered?scheme.order:[scheme.target];
    const right=answer.every((i,index)=>answers[index]===i);
    graded(right);
    record({id:"diagrama-"+slug+"-"+mode,concept:scheme.concept,kind:mode==="reconstrucție"?"order":"diagram",mode:"schemă",
      correct:right,answer:answers.map(i=>scheme.blocks[i].name).join(" → "),at:Date.now()});
  }
  return <Panel title="Exersează schema">
    <div className="actions">{(["completare","reconstrucție","examen"] as const).map(item=><button key={item} className={item===mode?"primary":"secondary"}
      onClick={()=>reset(item)}>{item==="completare"?"Completează blocul":item==="reconstrucție"?"Reconstituie traseul":"Mod examen"}</button>)}</div>
    <p>{mode==="completare"?"Identifică blocul lipsă.":ordered?"Adaugă blocurile în ordinea traseului principal.":"Alege numărul blocului care îndeplinește rolul descris."}</p>
    {!ordered && <Schematic scheme={scheme} hidden={mode==="examen"} focus={mode==="completare"?scheme.target:null}
      onPick={mode==="examen"&&correct===null?add:undefined} active={mode==="examen"?answers[0]??null:null}/>}
    {mode==="examen" && <p>{scheme.blocks[scheme.target].role}</p>}
    {mode!=="examen" && <div className="actions">{(ordered?choices:[...scheme.blocks.keys()]).map(i=><button className={"secondary "+(!ordered&&answers.includes(i)?"accent":"")}
      disabled={correct!==null||(ordered&&answers.includes(i))} key={i} onClick={()=>add(i)}>{scheme.blocks[i].name}</button>)}</div>}
    {answers.length>0&&<p>{answers.map(i=>mode==="examen"?"Bloc "+(i+1):scheme.blocks[i].name).join(" → ")}</p>}
    <div className="actions"><button className="primary" disabled={answers.length!==length||correct!==null} onClick={verify}>Verifică schema</button>
      <button className="secondary" onClick={()=>reset()}>Reia</button></div>
    {correct!==null&&<div className={"feedback "+(correct?"good":"bad")} aria-live="polite"><strong>{correct?"Corect":"Mai încearcă"}</strong>
      <p>{ordered?scheme.order.map(i=>scheme.blocks[i].name).join(" → "):scheme.blocks[scheme.target].name+" · "+scheme.blocks[scheme.target].role}</p></div>}
    <Source value={scheme.source}/>
  </Panel>;
}

