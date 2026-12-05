import { useState } from "react";
import { format, Header, Panel, Source } from "../components/Shared";
import { MathExpression, MathText } from "../components/MathText";
import { lessons } from "../data";
import { formulas } from "../data/formulas";
import type { Formula } from "../data/formulas";
import { parseNumber } from "../engines/study";
import type { Attempt } from "../engines/study";

export function Calculator({ formula, record }: { formula: Formula; record: (attempt: Attempt) => void }) {
  const values = formula.parameters.map(param => String(param.value));
  const [inputs, update] = useState(values);
  const [inverse, setInverse] = useState(false);
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState<boolean | null>(null);
  const numbers = inputs.map(parseNumber);
  const valid = numbers.every((value, i) => Number.isFinite(value) && value >= (formula.parameters[i].min ?? -Infinity) && value <= (formula.parameters[i].max ?? Infinity));
  const result = valid ? formula.calculate(numbers) : null;
  const defined = result && Number.isFinite(result.value) && (formula.id !== "level-height" || result.value >= 0);
  function verify() {
    if (!result || !defined || !Number.isFinite(parseNumber(answer))) return;
    const correct = Math.abs(parseNumber(answer) - result.value) <= Math.max(0.000051, Math.abs(result.value) * 0.001);
    setChecked(correct);
    record({ id: formula.id, concept: formula.concept, kind: "num", mode: "calculator", correct, answer, at: Date.now() });
  }
  return <div className="calculator">
    <div className="actions"><button type="button" className={!inverse ? "primary" : "secondary"} onClick={() => {setInverse(false); setChecked(null);}}>Calculează</button>
    <button type="button" className={inverse ? "primary" : "secondary"} onClick={() => {setInverse(true); setChecked(null); setAnswer("");}}>Calculez eu</button>
    <button className="text-button" type="button" onClick={() => {update(values); setAnswer(""); setChecked(null);}}>Resetează</button></div>
    <div className="input-grid">{formula.parameters.map((param,index) => <label className="field" key={param.name}>{param.name} · {param.label} ({param.unit})
      <input inputMode="decimal" value={inputs[index]} onChange={event => {
        update(inputs.map((value,i) => i === index ? event.target.value : value));
        setChecked(null);
      }}/>
    </label>)}</div>
    {!defined ? <p className="feedback bad" role="status">Valorile ies din domeniul formulei. Verifică semnele, divizorii și condițiile de aplicare.</p> :
      <>{inverse && <div className="actions align-end"><label className="field">Rezultatul tău ({formula.unit})
        <input value={answer} inputMode="decimal" onChange={event => {setAnswer(event.target.value); setChecked(null);}}/></label>
        <button type="button" className="primary" onClick={verify} disabled={checked !== null || !Number.isFinite(parseNumber(answer))}>Verifică</button></div>}
      {(!inverse || checked !== null) && <div className={"feedback " + (checked === false ? "bad" : "good")}>
        <strong>{checked === null ? "Rezultat" : checked ? "Corect" : "De revăzut"} · {format(result.value)} {formula.unit}</strong>
        <p className="math"><MathExpression latex={result.substitution} display/></p><p>{result.steps} {formula.interpretation}</p>
      </div>}</>}
  </div>;
}

export function Formulas({ record, selectedId }: { record: (attempt: Attempt) => void; selectedId?: string }) {
  const [selected, select] = useState(selectedId||formulas[0].id);
  const [search, setSearch] = useState("");
  const visible = formulas.filter(formula => (formula.title + formula.expression).toLowerCase().includes(search.toLowerCase()));
  const formula = visible.find(item => item.id === selected) ?? visible[0];
  return <><Header title="Formule și calculatoare">Alege o relație și verifică fiecare etapă, cu unități.</Header>
    <div className="split">
      <Panel title="Calculatoare"><label className="field">Caută o formulă<input type="search" value={search} onChange={event => setSearch(event.target.value)}/></label>
        <div className="selection">{visible.map(item => <button key={item.id} className={item.id === formula?.id ? "active" : ""} onClick={() => select(item.id)}>{item.title}</button>)}
          {!visible.length && <p className="muted">Nicio formulă găsită.</p>}</div></Panel>
      {formula && <Panel title={formula.title} key={formula.id}><p className="math"><MathExpression latex={formula.expression} display/></p><p>{formula.conditions}</p>
        <p className="muted"><strong>Verifică</strong> · {formula.trap}</p><Calculator formula={formula} record={record}/><Source value={formula.source}/>
      </Panel>}
    </div>
    <Panel title="Formular pe lecții"><div className="list">{lessons.map(lesson => <details key={lesson.id}><summary>{lesson.title}</summary>
      <p className="math"><MathText text={lesson.formula}/></p><p><MathText text={lesson.worked}/></p><Source value={lesson.source}/></details>)}</div></Panel>
  </>;
}

