import { useEffect, useState } from "react";
import { Icon } from "./components/Shared";
import type { IconName } from "./components/Shared";
import { Exhibit } from "./components/Scheme";
import { Academy, Dashboard, Diagnostic, Mistakes, Quiz, StudyPlan } from "./pages/Core";
import { Formulas } from "./pages/Formulas";
import { Labs } from "./pages/Labs";
import { Schemes } from "./pages/Schemes";
import { Problems } from "./pages/Problems";
import { Exam } from "./pages/Exam";
import { Flashcards, LastMinute } from "./pages/Review";
import { addAttempts, initialProgress, recentMistakes, useStored } from "./engines/study";
import type { Attempt, Result } from "./engines/study";
import { questionById } from "./data";

const navigation: { name: string; path: string; icon: IconName }[][] = [
  [
    { name:"Panou de studiu",path:"panou",icon:"grid" },
    { name:"Academia",path:"academia",icon:"book" },
    { name:"Laboratoare",path:"laborator",icon:"flask" },
    { name:"Scheme interactive",path:"scheme",icon:"nodes" },
    { name:"Formule",path:"formule",icon:"formula" },
    { name:"Probleme practice",path:"probleme",icon:"target" },
  ],[
    { name:"Flashcards",path:"flashcards",icon:"cards" },
    { name:"Quiz",path:"quiz",icon:"quiz" },
    { name:"Diagnostic",path:"diagnostic",icon:"target" },
    { name:"Simulator de examen",path:"examen",icon:"award" },
    { name:"Greșelile mele",path:"greseli",icon:"repeat" },
    { name:"Ultimul moment",path:"recapitulare",icon:"bolt" },
    { name:"Plan intensiv",path:"plan",icon:"clock" },
  ],
];

function readPath() { return location.hash.replace(/^#\/?/, "") || "panou"; }
const renderDiagram = (id: string) => <Exhibit key={id} id={id}/>;
const renderTest = (id: string) => <Exhibit key={id} id={id} test/>;

export function App() {
  const [route,setRoute]=useState(readPath);
  const [menu,setMenu]=useState(false);
  const [progress,save,saved]=useStored("studylab-progress-v1",initialProgress);
  const [page,id=""]=route.split("/");
  useEffect(()=>{
    function changed(){setRoute(readPath());setMenu(false);window.scrollTo(0,0);}
    window.addEventListener("hashchange",changed);
    return ()=>window.removeEventListener("hashchange",changed);
  },[]);
  function go(path:string){location.hash="/"+path;setMenu(false);}
  function record(attempt:Attempt){save(current=>addAttempts(current,[attempt]));}
  function result(next:Result){save(current=>({...current,results:[...current.results,next].slice(-50)}));}
  function complete(attempts:Attempt[], next:Result){
    save(current=>({...addAttempts(current,attempts),results:[...current.results,next].slice(-50)}));
  }
  function mark(lesson:string,unclear:boolean){
    save(current=>({...current,viewed:[...new Set([...current.viewed,lesson])],unclear:unclear?[...new Set([...current.unclear,lesson])]:current.unclear}));
  }
  function abandon(problem:string,active:boolean){
    save(current=>({...current,abandoned:active?[...new Set([...current.abandoned,problem])]:current.abandoned.filter(value=>value!==problem)}));
  }
  let view;
  switch(page){
    case "academia": view=<Academy id={id} go={go} progress={progress} record={record} mark={mark} renderDiagram={renderDiagram} renderTest={renderTest}/>;break;
    case "formule": view=<Formulas key={id} selectedId={id} record={record}/>;break;
    case "laborator": view=<Labs id={id} record={record} go={go}/>;break;
    case "scheme": view=<Schemes id={id} go={go} record={record}/>;break;
    case "probleme": view=<Problems id={id} go={go} record={record} abandon={abandon}/>;break;
    case "flashcards": view=<Flashcards progress={progress} save={(id,review)=>save(current=>({...current,reviews:{...current.reviews,[id]:review}}))}/>;break;
    case "recapitulare": view=<LastMinute progress={progress} go={go}/>;break;
    case "quiz": view=<Quiz record={record} result={result} renderDiagram={renderTest}/>;break;
    case "examen": view=<Exam go={go} record={record} complete={complete} progress={progress}/>;break;
    case "diagnostic": view=<Diagnostic progress={progress} record={record} complete={outcome=>save(current=>({...current,
      results:outcome?[...current.results,outcome].slice(-50):current.results,diagnostic:outcome?"done":"zero"}))} go={go} renderDiagram={renderTest}/>;break;
    case "greseli": view=<Mistakes progress={progress} go={go}/>;break;
    case "recap-erori": view=<Quiz record={record} result={result} renderDiagram={renderTest}
      initialReview={recentMistakes(progress).flatMap(error=>questionById[error.id]?[questionById[error.id]]:[])}/>;break;
    case "plan": view=<StudyPlan go={go}/>;break;
    default: view=<Dashboard progress={progress} go={go} onTime={examTime=>save(current=>({...current,examTime}))}/>;
  }
  return <div className="shell">
    <header className="mobile-header"><button className="icon-button" aria-label="Meniu" aria-expanded={menu} onClick={()=>setMenu(!menu)}><Icon name={menu?"close":"menu"}/></button><span>StudyLab</span></header>
    {menu&&<button className="overlay" aria-label="Închide meniul" onClick={()=>setMenu(false)}/>}
    <aside className={"sidebar "+(menu?"open":"")}>
      <a className="brand" href="#/panou" onClick={()=>setMenu(false)}><span className="logo"><Icon name="flask" size={24}/></span><span>StudyLab<small>Tota–Tirian</small></span></a>
      <nav aria-label="Navigare principală">{navigation.map((group,index)=><div className="nav-group" key={index}>{group.map(item=><a key={item.path} href={"#/"+item.path}
        className={page===item.path?"active":""} aria-current={page===item.path?"page":undefined} onClick={()=>setMenu(false)}><Icon name={item.icon} size={18}/>{item.name}</a>)}</div>)}</nav>
      <div className="sidebar-bottom"><a href="/EXAM_MASTER.md" target="_blank" rel="noreferrer"><Icon name="guide" size={17}/> Ghid de examen ↗</a>
      <span className="offline"><i/> Aplicație locală</span></div>
    </aside>
    <main id="main" className="main">
      {!saved&&<p className="feedback bad" role="alert">Browserul nu a putut salva progresul local. Sesiunea curentă rămâne disponibilă până la reîncărcare.</p>}
      <div className="main-inner" key={page}>{view}</div>
    </main>
  </div>;
}

