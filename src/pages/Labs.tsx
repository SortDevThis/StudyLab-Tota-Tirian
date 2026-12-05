import { useEffect, useMemo, useState } from "react";
import { Chart, palette } from "../components/Chart";
import { Exhibit } from "../components/Scheme";
import { MathExpression } from "../components/MathText";
import { format, Header, Panel, Source } from "../components/Shared";
import { labGuides } from "../data/labs";
import { closedLoop, defaults, fuzzyExample, pt1, tankSeries, twoLags } from "../simulations/models";
import type { LoopSettings, TankSettings } from "../simulations/models";
import type { Attempt } from "../engines/study";

const experiments = [
  {id:"loop",title:"Bucla P / PI / PID",concept:"pid",diagram:"gunt",source:"S11 11–12; S02 11–12, 16; S03 2–5"},
  {id:"tank",title:"Rezervor · I sau PT1",concept:"nivel",diagram:"tank",source:"S02 8–12; S05 2–5"},
  {id:"lags",title:"Identificare · PT1 și ordinul doi",concept:"pt1",diagram:"rt040",source:"S01 16; S08 3–4; S11 11"},
  {id:"fuzzy",title:"Fuzificare și reguli",concept:"fuzzy",diagram:"fuzzy",source:"S04 16–20"},
] as const;
type Mode = "explore" | "guided" | "challenge";
type SimProps = { mode: Mode; record: (attempt: Attempt)=>void };

function Slider({ name, value, min, max, step, unit="", change }: {
  name: string; value: number; min: number; max: number; step: number; unit?: string; change: (number: number)=>void;
}) {
  return <label className="slider"><span>{name}<output>{format(value)} {unit}</output></span>
    <input aria-label={name} type="range" min={min} max={max} step={step} value={value} onChange={event=>change(Number(event.target.value))}/>
  </label>;
}

function Challenge({ description, correct, onCheck, value }: { description: string; correct: boolean; onCheck: ()=>void; value: string }) {
  const [submitted,setSubmitted]=useState(false);
  return <div className="feedback"><strong>Provocare practică</strong><p>{description}</p>
    <button className="primary" onClick={()=>{setSubmitted(true);onCheck();}}>Evaluează configurația</button>
    {submitted&&<p role="status">{correct?"Obiectivul este atins.":"Ajustează configurația."} {value}</p>}
  </div>;
}

function Loop({mode,record,plant="PT1"}:SimProps & {plant?: LoopSettings["plant"]}) {
  const base: LoopSettings = {...defaults,plant};
  const [config,update]=useState<LoopSettings>(base);
  const [play,setPlay]=useState(false);
  const [cursor,setCursor]=useState(0);
  const [step,advance]=useState(0);
  const samples=useMemo(()=>closedLoop(config),[config]);
  const final=samples.at(-1)!;
  const lastError=Math.abs(config.reference-final.y);
  const overshoot = config.reference > config.initial
    ? Math.max(0,...samples.map(p=>p.y-config.reference))/(config.reference-config.initial)*100 : null;
  const reduced=samples.filter((_,i)=>i%5===0);
  const current=samples[Math.min(samples.length-1,Math.round(cursor/config.dt))];
  const challenge=config.plant==="PT1"&&config.reference>=0.95&&config.reference<=1.05&&config.disturbance<=-0.15&&
    samples.filter(p=>p.t>=40).every(p=>Math.abs(p.y-config.reference)<0.02);
  useEffect(()=>{
    if(!play)return;
    const timer=setInterval(()=>setCursor(time=>Math.min(time+.2,config.duration)),40);
    return ()=>clearInterval(timer);
  },[play,config.duration]);
  useEffect(()=>{if(cursor>=config.duration)setPlay(false);},[cursor,config.duration]);
  function set<K extends keyof LoopSettings>(key:K,value:LoopSettings[K]) {update(previous=>({...previous,[key]:value}));}
  function reset() {update(base);setCursor(0);setPlay(false);advance(0);}
  const guide=[
    {label:"Începe cu P",text:"Alege PT1 și regulator P. Pentru K=1 și Kp=1,6, estimează X∞≈0,615 la referința W=1. Compară cu finalul curbei.",config:{...base,plant:"PT1",regulator:"P"} as LoopSettings},
    {label:"Adaugă integrarea",text:"Alege PI cu Ti=4 s. Observă cum comanda atinge o valoare nenulă chiar când eroarea devine mică.",config:{...base,plant:"PT1",regulator:"PI"} as LoopSettings},
    {label:"Introdu perturbația",text:"Setează Z=−0,3 la 15 s. Urmărește semnalul de comandă și revenirea ieșirii în jurul referinței.",config:{...base,plant:"PT1",regulator:"PI",disturbance:-.3} as LoopSettings},
  ];
  return <div className="lab-body">
    {mode==="guided"&&<div className="feedback"><strong>{step+1}/3 · {guide[step].label}</strong><p>{guide[step].text}</p>
      <div className="actions"><button className="secondary" onClick={()=>update(guide[step].config)}>Aplică valorile</button>
        <button className="text-button" onClick={()=>advance((step+1)%guide.length)}>Pasul următor</button></div></div>}
    {mode==="challenge"&&<Challenge description="Alege planta PT1, păstrează W≈1 și setează Z≤−0,15. În ultimele 5 s, menține |W−X| sub 0,02." correct={challenge}
      value={"Eroarea la 45 s este "+format(lastError)+"."} onCheck={()=>record({id:"lab-loop",concept:"pid",kind:"simulation",mode:"laborator",correct:challenge,answer:"Eroare "+format(lastError),at:Date.now()})}/>}
    <div className="lab-layout"><div className="lab-controls">
      <div className="input-grid">
        <label className="field">Plantă<select value={config.plant} onChange={e=>set("plant",e.target.value as LoopSettings["plant"])}><option>PT1</option><option>I</option></select></label>
        <label className="field">Regulator<select value={config.regulator} onChange={e=>set("regulator",e.target.value as LoopSettings["regulator"])}><option>P</option><option>PI</option><option>PID</option></select></label></div>
      <Slider name="Kp" min={0} max={8} step={.1} value={config.kp} change={v=>set("kp",v)}/>
      {config.regulator!=="P"&&<Slider name="Ti" unit="s" min={.2} max={12} step={.1} value={config.ti} change={v=>set("ti",v)}/>}
      {config.regulator==="PID"&&<Slider name="Td" unit="s" min={0} max={2} step={.05} value={config.td} change={v=>set("td",v)}/>}
      <Slider name="Referință W" min={0} max={2} step={.05} value={config.reference} change={v=>set("reference",v)}/>
      <Slider name="Perturbație Z" min={-1} max={1} step={.05} value={config.disturbance} change={v=>set("disturbance",v)}/>
      <details><summary>Condiții inițiale și plantă</summary>
        <Slider name="X(0)" min={-1} max={2} step={.05} value={config.initial} change={v=>set("initial",v)}/>
        <Slider name="Câștig plantă K" min={.1} max={3} step={.1} value={config.gain} change={v=>set("gain",v)}/>
        {config.plant==="PT1"&&<Slider name="Constanta plantei T" unit="s" min={.5} max={10} step={.1} value={config.tau} change={v=>set("tau",v)}/>}
        <Slider name="Limită comandă ±" min={.25} max={8} step={.25} value={config.limit} change={v=>set("limit",v)}/>
        <Slider name="Moment perturbare" unit="s" min={0} max={35} step={1} value={config.disturbanceAt} change={v=>set("disturbanceAt",v)}/>
      </details><button className="secondary" onClick={reset}>Resetează experimentul</button>
    </div><div className="lab-plot">
      <Chart xLabel="t [s]" yLabel="amplitudine normalizată" marker={cursor} series={[
        {name:"Ieșire X",color:palette.y,points:reduced}, {name:"Referință W",color:palette.r,points:reduced.map(p=>({...p,y:p.r})),dash:true},
        {name:"Comandă Y",color:palette.u,points:reduced.map(p=>({...p,y:p.u}))}, {name:"Perturbație Z",color:palette.d,points:reduced.map(p=>({...p,y:p.d})),dash:true},
      ]}/>
      <div className="actions"><button className="secondary small" onClick={()=>{if(cursor>=config.duration)setCursor(0);setPlay(!play);}}>{play?"Pauză":"Redă experimentul"}</button>
        <strong>t={format(cursor)} s · X={format(current.y)} · Y={format(current.u)}</strong></div>
      <Slider name="Cursor" unit="s" min={0} max={config.duration} step={.1} value={cursor} change={setCursor}/>
      <p className="muted" aria-live="polite">La {config.duration} s · X={format(final.y)} · E={format(config.reference-final.y)}{overshoot===null?"":" · vârf peste W="+format(overshoot)+"%"}</p>
      <p className="math"><MathExpression latex={config.plant==="PT1" ? String.raw`T\dot X=K(Y+Z)-X` : String.raw`\dot X=K(Y+Z)`} display/>
        <MathExpression latex={String.raw`E=W-X`}/> · Comanda este limitată la ±{format(config.limit)}.</p>
      <p className="muted">Model pedagogic normalizat. Evoluția plantei între eșantioane este calculată exact pentru intrare constantă la pas de {format(config.dt)} s. I are protecție la acumulare în saturație, iar D filtrată acționează pe măsurare. Perturbația Z, cu semn, se adaugă la semnalul Y înainte de proces, ca topologie în S11 fig. 2.6.</p>
    </div></div>
  </div>;
}

function Tank({mode,record}:SimProps) {
  const base:TankSettings={area:1.5,inlet:.028,outlet:.018,initial:.45,slope:.065,duration:70};
  const [config,update]=useState(base);
  const points=tankSeries(config);
  const openTank=tankSeries({...config,slope:0});
  const last=points.at(-1)!.y;
  const challenge=config.slope>0&&config.inlet>config.outlet&&last>=.65&&last<=.68;
  function set(key:keyof TankSettings,value:number){update(last=>({...last,[key]:value}));}
  return <div className="lab-body">
    {mode==="guided"&&<div className="feedback"><strong>Compară ipotezele</strong><p>Setează kL=0 și mărește diferența Fₐ−Fₑ. Apoi mărește kL și observă apariția platoului. Încearcă și o alimentare egală cu evacuarea inițială.</p></div>}
    {mode==="challenge"&&<Challenge description="Obține între 0,65 și 0,68 m la t=70 s. Folosește o pantă pozitivă a evacuării și Fₐ mai mare decât Fₑ₀." correct={challenge}
      value={"L(70 s)="+format(last)+" m."} onCheck={()=>record({id:"lab-tank",concept:"nivel",kind:"simulation",mode:"laborator",correct:challenge,answer:String(last),at:Date.now()})}/>}
    <div className="lab-layout"><div className="lab-controls">
      <Slider name="Secțiune S" unit="m²" min={.5} max={3} step={.05} value={config.area} change={v=>set("area",v)}/>
      <Slider name="Debit Fₐ" unit="m³/s" min={0} max={.06} step={.001} value={config.inlet} change={v=>set("inlet",v)}/>
      <Slider name="Debit Fₑ₀" unit="m³/s" min={0} max={.06} step={.001} value={config.outlet} change={v=>set("outlet",v)}/>
      <Slider name="Nivel L₀" unit="m" min={.15} max={.9} step={.01} value={config.initial} change={v=>set("initial",v)}/>
      <Slider name="Pantă kL" unit="m²/s" min={0} max={.18} step={.001} value={config.slope} change={v=>set("slope",v)}/>
      <button className="secondary" onClick={()=>update(base)}>Resetează experimentul</button>
    </div><div className="lab-plot">
      <Chart xLabel="t [s]" yLabel="L [m]" series={[{name:"Model ales",color:palette.y,points},{name:"Evacuare constantă · I",color:palette.r,points:openTank,dash:true}]}/>
      <div className="tank-display"><div className="tank-vessel"><div style={{height:Math.min(100,last*60)+"%"}}/></div><div><strong>{format(last)} m</strong><p>Nivel la t=70 s</p></div></div>
      <p className="math"><MathExpression latex={String.raw`S\dot L=F_a-F_{e0}-k_L(L-L_0)`} display/></p><p className="muted">Model de curs pentru kL=0 și aproximare locală pentru kL&gt;0. L₀ este și nivelul de pornire. Graficul oprește scăderea la golire. Nu include preaplin sau curbă de calibrare. Dacă variația e mare față de L₀, verifică întâi dacă aproximarea locală rămâne justificată.</p>
    </div></div>
  </div>;
}

function Lags({mode,record}:SimProps) {
  const [a,setA]=useState(2);
  const [b,setB]=useState(4);
  const [r,setR]=useState(1);
  const points=Array.from({length:241},(_,i)=>({t:i/8,y:pt1(i/8,1,a,r)}));
  const two=points.map(p=>({t:p.t,y:r*twoLags(p.t,a,b)}));
  const ratio = twoLags(10,a,b);
  const challenge=ratio>=.8&&ratio<=.84;
  return <div className="lab-body">
    {mode==="guided"&&<div className="feedback"><strong>Compară timpii</strong><p>Citește t=T₁ pe curba PT1 și verifică 63,2% din treapta u. Mărește T₂ și observă ce se schimbă la începutul curbei de ordinul doi.</p></div>}
    {mode==="challenge"&&<Challenge description="Reglează T₁ și T₂ astfel încât răspunsul de ordin doi să fie între 80% și 84% din platou la t=10 s." correct={challenge}
      value={"Proporție la 10 s: "+format(ratio*100)+"%."} onCheck={()=>record({id:"lab-lags",concept:"pt1",kind:"simulation",mode:"laborator",correct:challenge,answer:String(ratio),at:Date.now()})}/>}
    <div className="lab-layout"><div className="lab-controls">
      <Slider name="T₁" unit="s" min={.25} max={10} step={.05} value={a} change={setA}/>
      <Slider name="T₂" unit="s" min={.25} max={10} step={.05} value={b} change={setB}/>
      <Slider name="Treaptă u" min={.25} max={2} step={.05} value={r} change={setR}/>
      <button className="secondary" onClick={()=>{setA(2);setB(4);setR(1);}}>Resetează experimentul</button>
    </div><div className="lab-plot"><Chart xLabel="t [s]" yLabel="Δy" marker={a} series={[{name:"Un element PT1",color:palette.y,points},{name:"Două PT1 în serie",color:palette.r,points:two}]}/>
      <p className="math"><MathExpression latex={String.raw`G_1(s)=\frac{1}{1+T_1s},\quad G_2(s)=\frac{1}{(1+T_1s)(1+T_2s)}`} display/></p>
      <p className="muted">Condițiile inițiale sunt nule. Două constante pozitive în serie sunt un caz de ordinul doi fără oscilații. Curbele ilustrează calitativ alegerea unui senzor apropiat sau îndepărtat de elementul Peltier.</p></div></div>
  </div>;
}

function Fuzzy({mode,record}:SimProps) {
  const [temp,setTemp]=useState(.35);
  const [risk,setRisk]=useState(.25);
  const [selected,select]=useState(0);
  const result=fuzzyExample(temp,risk);
  const target=result.centroid>=.615;
  const rules=["Temperatură joasă ȘI risc mic → corecție mică","Temperatură joasă ȘI risc mare → corecție mare",
    "Temperatură mare ȘI risc mic → corecție mare","Temperatură mare ȘI risc mare → corecție mare"];
  return <div className="lab-body">
    {mode==="guided"&&<div className="feedback"><strong>Urmărește o regulă</strong><p>Alege regula a doua. Coboară temperatura la 0,2 și ridică riscul la 0,8. μ(temperatură joasă)=0,8, μ(risc mare)=0,8 și activarea este minimul.</p></div>}
    {mode==="challenge"&&<Challenge description="Obține un centroid al corecției de cel puțin 0,615. Identifică regula care contribuie cel mai mult." correct={target}
      value={"Centroid: "+format(result.centroid)+"."} onCheck={()=>record({id:"lab-fuzzy",concept:"fuzzy",kind:"simulation",mode:"laborator",correct:target,answer:String(result.centroid),at:Date.now()})}/>}
    <div className="lab-layout"><div className="lab-controls">
      <Slider name="Temperatură normalizată" min={0} max={1} step={.01} value={temp} change={setTemp}/>
      <Slider name="Risc normalizat" min={0} max={1} step={.01} value={risk} change={setRisk}/>
      <button className="secondary" onClick={()=>{setTemp(.35);setRisk(.25);select(0);}}>Resetează experimentul</button>
    </div><div className="lab-plot"><Chart xLabel="corecție normalizată" yLabel="μ" marker={result.centroid} series={[{name:"Ieșire agregată",color:palette.y,points:result.aggregated}]}/>
      <div className="selection">{rules.map((rule,i)=><button key={rule} className={selected===i?"active":""} onClick={()=>select(i)}>{rule} · {format(result.rules[i])}</button>)}</div>
      <p className="math">AND prin minim · agregare prin maxim
        <MathExpression latex={String.raw`c=\frac{\sum_i x_i\mu_i}{\sum_i \mu_i}\approx ${format(result.centroid).replace(",", "{,}")}`} display/>
      </p>
      <p className="muted">Demonstrator static. Intrările pornesc la 0,35 și 0,25. Funcțiile μ pentru „mic” și „mare” sunt 1−x și x; defuzificarea folosește centroidul cu integrare trapezoidală. Valorile și cele patru reguli sunt alese didactic. S04 descrie bazele industriale de 225 și 75 de reguli.</p></div></div>
  </div>;
}

const redirects: Record<string,string> = {sar:"loop", response:"lags",cascade:"rt040",hierarchy:"loop",casting:"fuzzy",rnsdf:"fuzzy",digital:"loop"};

export function Labs({ id, go, record }: { id: string; go: (path: string)=>void; record: (attempt: Attempt)=>void }) {
  const [mode,setMode]=useState<Mode>("explore");
  const routed=redirects[id]??id;
  const guide=labGuides.find(lab=>lab.id===routed);
  const experiment=experiments.find(item=>item.id===(guide?.experiment??routed))??experiments[0];
  const type=experiment.id;
  const params={mode,record};
  return <><Header title="Laboratoare virtuale">Modifică o intrare, urmărește semnalele și compară rezultatul cu predicția ta.</Header>
    <div className="lab-nav actions">{experiments.map(item=><button key={item.id} className={experiment.id===item.id&&!guide?"primary":"secondary"}
      onClick={()=>go("laborator/"+item.id)}>{item.title}</button>)}</div>
    <Panel title={guide?.title??experiment.title} key={routed}>
      {guide&&<><p>{guide.roles}</p><p className="muted">{guide.observation}</p></>}
      <div className="actions no-print">{([["explore","Explorează"],["guided","Laborator ghidat"],["challenge","Provocare practică"]] as const).map(([name,label])=>
        <button key={name} className={mode===name?"primary":"secondary"} onClick={()=>setMode(name)}>{label}</button>)}</div>
      {type==="loop"?<Loop {...params} plant={guide?.id==="rt060"?"I":"PT1"}/>:type==="tank"?<Tank {...params}/>:type==="lags"?<Lags {...params}/>:<Fuzzy {...params}/>}
      <Exhibit key={guide?.diagram??experiment.diagram} id={guide?.diagram??experiment.diagram}/><Source value={guide?.source??experiment.source}/>
      {guide&&<Source value={experiment.source}/>}
    </Panel>
    <Panel title="Standurile din suporturi"><div className="lab-nav actions">{labGuides.map(lab=><button key={lab.id} className={guide===lab?"primary":"secondary"}
      onClick={()=>go("laborator/"+lab.id)}>{lab.title}</button>)}</div></Panel>
  </>;
}

