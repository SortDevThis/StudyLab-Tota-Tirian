import { useId, useState } from "react";
import { diagrams } from "../data/diagrams";
import type { Block, Point, Port, Scheme, Signal } from "../data/diagrams";
import { Chart, palette } from "./Chart";
import { Panel, Source } from "./Shared";
import { shuffle } from "../engines/study";
import type { Attempt } from "../engines/study";

const halfWidth = 62;
const halfHeight = 24;
function anchor(block: Block, port: Port, arrow = false, offset = 0): Point {
  const horizontal = halfWidth + (arrow ? 3 : 0);
  const vertical = halfHeight + (arrow ? 3 : 0);
  switch (port) {
    case "left": return [block.x - horizontal, block.y + offset];
    case "right": return [block.x + horizontal, block.y + offset];
    case "top": return [block.x + offset, block.y - vertical];
    case "bottom": return [block.x + offset, block.y + vertical];
  }
}

function geometry(scheme: Scheme, link: Signal) {
  const start = anchor(scheme.blocks[link.from], link.fromPort, false, link.fromOffset);
  const end = anchor(scheme.blocks[link.to], link.toPort, true);
  const points = [start, ...link.via, end];
  let bestLength = -1;
  let label = {x: 0, y: 0, align: "middle" as "middle" | "start"};
  points.slice(1).forEach(([x, y], i) => {
    const [prevX, prevY] = points[i];
    const isHorizontal = y === prevY;
    const length = Math.hypot(x - prevX, y - prevY);
    if (length <= bestLength) return;
    bestLength = length;
    label = isHorizontal
      ? {x: (x + prevX) / 2, y: y - 9, align: "middle"}
      : {x: (x + prevX) / 2 + 7, y: (y + prevY) / 2 - 3, align: "start"};
  });
  if (points.length === 2 && start[1] === end[1]) label.y -= halfHeight + 1;
  return {d: "M" + points.map(([x, y]) => `${x} ${y}`).join("L"), ...label};
}

function wrapName(name: string) {
  if (name.length <= 20) return [name];
  const words = name.split(" ");
  const midpoint = name.length / 2;
  let index = 1;
  let distance = Infinity;
  for (let split = 1; split < words.length; split++) {
    const candidate = Math.abs(words.slice(0, split).join(" ").length - midpoint);
    if (candidate < distance) {
      distance = candidate;
      index = split;
    }
  }
  return [words.slice(0, index).join(" "), words.slice(index).join(" ")].filter(Boolean);
}

function SvgNotation({ text }: { text: string }) {
  return <>{text.split(/(_[A-Za-z])/).map((part, index) => index % 2
    ? <tspan key={index} baselineShift="sub" fontSize="75%">{part.slice(1)}</tspan>
    : <tspan key={index}>{part}</tspan>)}</>;
}

export function Schematic({ scheme, hidden=false, active=null, focus=null, moving=false, onPick }: {
  scheme: Scheme; hidden?: boolean; active?: number | null; focus?: number | null; moving?: boolean; onPick?: (i: number)=>void;
}) {
  const marker = useId();
  return <div className="diagram-scroll"><svg className="diagram" viewBox={`0 0 980 ${scheme.height ?? 260}`} role="group" aria-label={scheme.title}>
    <defs><marker id={marker} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="m1 1 6 3-6 3" fill="none" stroke="#87c7c1"/></marker></defs>
    {scheme.signals.map((link,index) => {
      const arrow=geometry(scheme,link);
      return <g key={index}><path d={arrow.d} fill="none" className="signal" markerEnd={`url(#${marker})`}/>
        {moving && <path d={arrow.d} fill="none" className="signal moving"/>}
        {!hidden && link.label && <text x={arrow.x} y={arrow.y} className="signal-label" textAnchor={arrow.align}><SvgNotation text={link.label}/></text>}
      </g>;
    })}
    {scheme.blocks.map((block,i) => {
      const concealed = hidden || focus === i;
      const headline = focus === i ? "?" : hidden ? String(i + 1) : block.notation;
      const names = concealed ? [] : wrapName(block.notation ? "(" + block.name + ")" : block.name);
      return <g key={i} className={"diagram-node "+(active===i||focus===i?"picked":"")}
        role={onPick?"button":undefined} tabIndex={onPick?0:undefined}
        aria-label={concealed ? "Bloc "+(i+1) : block.notation ? block.notation+" ("+block.name+")" : block.name}
        onClick={onPick ? ()=>onPick(i) : undefined} onKeyDown={onPick ? event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();onPick(i);}}:undefined}>
        <rect x={block.x-halfWidth} y={block.y-halfHeight} width={halfWidth*2} height={halfHeight*2} rx={8}/>
        {headline && <text x={block.x} y={block.y + (concealed ? 5 : -7)} className="block-notation" textAnchor="middle"><SvgNotation text={headline}/></text>}
        {names.length > 0 && <text x={block.x} y={block.y + (headline ? 7 : names.length === 2 ? -1 : 4)}
          className={headline ? "block-caption" : "block-name"} textAnchor="middle">
          {names.map((line, index) => <tspan key={index} x={block.x} dy={index === 0 ? 0 : 11}>{line}</tspan>)}
        </text>}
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
    {!hidden && scheme.glossary && <ul className="diagram-glossary" aria-label="Legenda notațiilor">
      {scheme.glossary.map(([notation,name])=><li key={notation}><strong>{notation}</strong> ({name})</li>)}
    </ul>}
    <p className="diagram-info no-print" aria-live="polite">{picked===null?"Alege un bloc pentru a citi rolul său.":hidden?"Bloc "+(picked+1)+" · "+scheme.blocks[picked].role:scheme.blocks[picked].name+" · "+scheme.blocks[picked].role}</p>
    {!hidden && <p className="diagram-evidence">{scheme.evidence}</p>}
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

