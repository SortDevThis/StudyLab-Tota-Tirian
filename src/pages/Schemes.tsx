import { diagrams } from "../data/diagrams";
import { Exhibit, SchemeExercise } from "../components/Scheme";
import { Header, Panel, Source } from "../components/Shared";
import type { Attempt } from "../engines/study";

export function Schemes({ id, go, record }: { id: string; go: (path: string)=>void; record: (attempt: Attempt)=>void }) {
  const active = diagrams[id] ?? diagrams.sar;
  return <><Header title="Scheme interactive">Urmărește fluxurile și apoi reconstituie traseul din memorie.</Header>
    <div className="split"><Panel title="Scheme"><div className="selection">{Object.entries(diagrams).map(([key,scheme])=><button key={key}
      className={active===scheme?"active":""} onClick={()=>go("scheme/"+key)}>{scheme.title}</button>)}</div></Panel>
    <div className="lesson"><Panel><Exhibit key={active.title} id={diagrams[id]?id:"sar"}/><Source value={active.source}/></Panel>
      <SchemeExercise key={active.title} scheme={active} slug={diagrams[id]?id:"sar"} record={record}/></div></div></>;
}

