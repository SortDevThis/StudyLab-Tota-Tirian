export interface Block {
  name: string;
  role: string;
  x: number;
  y: number;
}
export interface Signal {
  from: number;
  to: number;
  route?: "below" | "above" | "vertical";
  label?: string;
}
export interface Scheme {
  title: string;
  concept: string;
  source: string;
  blocks: Block[];
  signals: Signal[];
  order: number[];
  target: number;
}

const block = (name: string, role: string, x: number, y=85): Block => ({name,role,x,y});
const signal = (from: number, to: number, label?: string, route?: Signal["route"]): Signal => ({from,to,label,route});
function chain(title: string, concept: string, source: string, nodes: [string,string][], target: number): Scheme {
  return {title,concept,source,blocks:nodes.map(([name,role], i)=>block(name,role,75+130*i)),
    signals:nodes.slice(1).map((_,i)=>signal(i,i+1)),order:nodes.map((_,i)=>i),target};
}

function stand(title: string, concept: string, source: string, actuator: [string,string], plant: [string,string],
  sensor: [string,string], disturbance?: [string,string]): Scheme {
  const scheme: Scheme = {
    title,concept,source,blocks:[
      block("PC / PID","Compară referința W cu valoarea măsurată X și calculează comanda Y.",80),
      block(...actuator,245),block(...plant,410),block(...sensor,575),
    ],
    signals:[signal(0,1,"Y"),signal(1,2),signal(2,3),signal(3,0,"X","below")],order:[0,1,2,3],target:3,
  };
  if (disturbance) {scheme.blocks.push(block(...disturbance,690,177));scheme.signals.push(signal(4,2,"Z","above"));}
  return scheme;
}

export const diagrams: Record<string, Scheme> = {
  sar: {
    title:"Reacție negativă",concept:"sar",source:"S01 8, 17–18",
    blocks:[block("Referință","Valoarea prescrisă w, în scara de comparație.",65),
      block("Σ (+,−)","Scade semnalul de reacție din referință.",193),
      block("Regulator","Calculează comanda u pornind de la eroarea e.",321),
      block("Actuator","Aplică procesului acțiunea fizică.",449),
      block("Proces","Transformă acțiunea și perturbările în ieșirea y.",577),
      block("Ieșire y","Mărimea fizică pentru care se urmărește referința.",705),
      block("Traductor","Măsoară ieșirea y și o transmite comparatorului pe calea negativă.",449,175),
      block("Perturbație","Aici z intră pe canalul procesului. Punctul de injecție determină transferul de perturbare.",705,28)],
    signals:[signal(0,1,"w"),signal(1,2,"e"),signal(2,3,"u"),signal(3,4),signal(4,5,"y"),
      signal(5,6,undefined,"below"),signal(6,1,"−", "below"), signal(7,4,"z","above")],
    order:[0,1,2,3,4,5],target:6,
  },
  tank: stand("RT 010 · Lanțul de reglare a nivelului","nivel","S05 2–3",
    ["Pompă","Crește debitul de alimentare când primește comandă."],["Rezervor","Acumulează diferența dintre alimentare și evacuare."],
    ["Senzor","Măsoară presiunea coloanei de lichid pentru a estima nivelul."],["Evacuare","Electrovalva modifică evacuarea și perturbă nivelul."]),
  rt020: stand("RT 020 · Lanțul de reglare a debitului","debit","S06 2–4",
    ["Pompă / valvă","Pompa și electrovalva proporțională acționează asupra curgerii. Identifică semnalul folosit în fiecare încercare."],
    ["Circuit lichid","Apa circulă prin traseul închis."],["Turbină","Senzor debitmetric cu impulsuri proporționale cu debitul."],
    ["Perturbare","Schimbă condițiile de debit prin acționarea canalului Z."]),
  rt030: stand("RT 030 · Lanțul de reglare a presiunii","presiune","S07 2–3",
    ["Compresor","Introduce aer în vas."],["Vas rigid","Stochează masa de aer și dezvoltă presiunea."],["Traductor p","Transformă presiunea în semnal de reacție."],
    ["Electrovalvă","Crește evacuarea când se conectează perturbarea."]),
  rt040: stand("RT 040 · Lanțul de reglare termică","termic","S08 2–4",
    ["Peltier","Încălzește sau răcește un capăt al barei în funcție de comandă."],["Bară metalică","Transportă căldura și introduce inerție termică."],
    ["T1, T2, T3","Măsoară temperaturi în trei poziții ale barei. Un senzor este ales pentru control."],["Ventilator","Modifică pierderea de căldură."]),
  rt050: stand("RT 050 · Lanțul de reglare a turației","actionari","S09 2–3",
    ["Motor c.c.","Produce cuplu pentru volantă."],["Volantă","Stochează energie mecanică."],["Senzor inductiv","Măsoară turația prin impulsuri."],
    ["Generator","Aplică o sarcină perturbatoare."]),
  rt060: stand("RT 060 · Lanțul de reglare a poziției","actionari","S10 2–3",
    ["Motor reversibil","Mută căruciorul în ambele direcții."],["Cărucior","Integrează viteza în poziție până la limita cursei."],["Codor","Măsoară poziția pe ghidaj."]),
  cascade: {
    title:"Cascadă temperatură–debit",concept:"termic",source:"S02 21–22",
    blocks:[block("Reg. temperatură","Bucla exterioară calculează referința debitului agentului termic.",75),
      block("Reg. debit","Bucla interioară compară referința de debit cu debitul măsurat.",205),
      block("Valvă","Modifică alimentarea cu agent termic.",335),
      block("Debit agent","Mărimea internă asupra căreia acționează bucla rapidă.",465),
      block("Amestecător","Primește agent termic și produs. Ieșirea sa este temperatura amestecului.",595),
      block("Temperatură","Senzorul furnizează temperatura buclei externe.",725)],
    signals:[signal(0,1,"F*"),signal(1,2),signal(2,3),signal(3,4,"F"),signal(4,5,"T"),signal(3,1,"F măs.","below"),signal(5,0,"T măs.","below")],
    order:[0,1,2,3,4,5],target:1,
  },
  hierarchy: {
    title:"Conducere ierarhică și SC",concept:"ierarhie",source:"S03 1–2, 17–18",
    blocks:[block("Identificare","Estimează și actualizează modelul.",74),block("Optimizare","Calculează referințe fezabile după un criteriu.",224),
      block("Regulator local","Calculează comanda din referință și măsurare.",374),block("Proces","Produce ieșirile sub efectul comenzii și perturbațiilor.",524),
      block("Măsurare","Trimite ieșirea măsurată către reglare și identificare.",674)],
    signals:[signal(0,1,"model"),signal(1,2,"w*"),signal(2,3,"u"),signal(3,4,"y"),signal(4,2,undefined,"below"),signal(4,0,"date","below")],
    order:[0,1,2,3,4],target:1,
  },
  digital: chain("Calculul PID numeric","digital","S03 3–4",[
    ["eₙ, eₙ₋₁, eₙ₋₂","Erorile sunt prelevate la intervale de h secunde."],
    ["Ponderare","Aplică +C₁, −C₂ și +C₃, apoi factorul Kp."],
    ["Δuₙ","Rezultatul este variația comenzii."],
    ["uₙ₋₁ + Δuₙ","Adună variația la comanda precedentă."],
    ["uₙ","Comanda numerică a eșantionului curent."],
  ],1),
  casting: chain("Instalația de turnare continuă","turnare","S04 1–5",[
    ["Oală","Asigură legătura cu elaborarea oțelului."],
    ["Distribuitor","Alimentează uniform firele de turnare."],
    ["Cristalizor","Inițiază solidificarea crustei la pereții răciți."],
    ["Răcire secundară","Continuă solidificarea prin răcire controlată."],
    ["Extragere","Rolele susțin și ghidează semifabricatul."],
    ["Tăiere","Semifabricatul este separat după lungimea dorită."],
  ],2),
  fuzzy: chain("Etapele regulatorului fuzzy","fuzzy","S04 19–20",[
    ["Intrări q,v,T,RT","Variabile precise folosite de baza de reguli potrivită."],
    ["Fuzificare","Mapează datele numerice la grade de apartenență."],
    ["Inferență","Evaluează regulile activate și agregă ieșirile."],
    ["Defuzificare","Transformă rezultatul fuzzy în valori numerice."],
    ["Δq, Δv","Corecțiile relative pentru referințe."],
  ],2),
  rnsdf: {
    title:"Detecția și corecția în RN–SDF",concept:"rnsdf",source:"S04 12–18, 22–23",
    blocks:[block("Senzori T","Măsoară temperatura pe pereții cristalizorului.",70),
      block("RSD și RS","Combină indicii temporali și spațiali ai temperaturii.",204),
      block("RN = 0 sau 1","Semnalul indică dacă rețeaua a detectat fisură.",338),
      block("SDF","Alege baza 0 de prevenție sau baza 1 pentru fisură. Primește și mărimi de proces.",472),
      block("Referințe q și v","Aplică fracțiile Δq și Δv la referințele inițiale.",606),
      block("q, v, T, RT","RT este folosit în baza 0. La baza 1 intră q, v și T.",472,177)],
    signals:[signal(0,1,"T"),signal(1,2),signal(2,3,"0/1"),signal(3,4,"Δq, Δv"),signal(5,3,undefined,"vertical")],
    order:[0,1,2,3,4],target:3,
  },
};

