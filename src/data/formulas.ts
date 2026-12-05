import { format } from "../components/Shared";

export interface Parameter { name: string; label: string; unit: string; value: number; min?: number; max?: number; }
export interface Calculation { value: number; substitution: string; steps: string; }
export interface Formula {
  id: string;
  concept: string;
  title: string;
  expression: string;
  parameters: Parameter[];
  unit: string;
  conditions: string;
  interpretation: string;
  trap: string;
  source: string;
  calculate: (n: number[]) => Calculation;
}
const p = (name: string, label: string, unit: string, value: number, min?: number, max?: number): Parameter => ({ name, label, unit, value, min, max });
const f = format;
const n = (value: number) => f(value).replace(",", "{,}");

export const formulas: Formula[] = [
  {
    id: "feedback-dc", concept: "sar", title: "Reacție negativă · evaluare statică", expression: String.raw`T_r(0)=\frac{G_0}{1+G_0H_0}`,
    parameters: [p("G₀", "Câștig direct", "ieșire/intrare", 6), p("H₀", "Câștig reacție", "intrare/ieșire", 1)], unit: "ieșire/intrare",
    conditions: "Câștiguri finite, semnal de reacție comparabil cu referința, 1+G₀H₀≠0. Interpretarea ca regim final cere stabilitate.",
    interpretation: "Factorul dintre referință și ieșire în regimul staționar al modelului stabil.", trap: "Reacția negativă dă plus în numitor.", source: "S01 17–18",
    calculate: ([g,h]) => ({ value: g/(1+g*h), substitution: String.raw`\frac{${n(g)}}{1+${n(g)}\cdot ${n(h)}}`, steps: "Produsul de buclă este "+f(g*h)+", iar numitorul este "+f(1+g*h)+"." }),
  },
  {
    id: "pt1-value", concept: "pt1", title: "PT1 · variația la o treaptă", expression: String.raw`\Delta y(t)=K\Delta u\left(1-e^{-t/T}\right)`,
    parameters: [p("K","Câștig","ieșire/intrare",2),p("Δu","Amplitudinea treptei","unități intrare",3),p("t","Timpul măsurat","s",4,0),p("T","Constanta de timp","s",4,0.000001)], unit:"unități ieșire",
    conditions: "PT1 fără timp mort, pornire din echilibru. Adună y₀ dacă vrei ieșirea absolută.", interpretation: "Arată cât s-a modificat ieșirea după t.", trap: "Aplică 63,2% variației finale la t=T.", source: "S01 16",
    calculate: ([k,u,t,T]) => ({value:k*u*(-Math.expm1(-t/T)),substitution:String.raw`${n(k)}\cdot ${n(u)} \left(1-e^{-\frac{${n(t)}}{${n(T)}}}\right)`,steps:"Variația finală este "+f(k*u)+". Fracția atinsă la t este "+f(-Math.expm1(-t/T))+"."}),
  },
  {
    id:"level-height",concept:"nivel",title:"Rezervor · nivel după un interval",expression: String.raw`L(t)=L_0+\frac{(F_a-F_e)t}{S}`,
    parameters:[p("L₀","Nivel inițial","m",0.5,0),p("Fₐ","Debit de alimentare","m³/s",0.012,0),p("Fₑ","Debit de evacuare","m³/s",0.008,0),p("S","Secțiune","m²",2,0.000001),p("t","Interval","s",30,0)],unit:"m",
    conditions:"Secțiune și debite constante. Intervalul se termină înainte de golire sau de preaplin.",interpretation:"Crește cu surplusul de volum împărțit la secțiune.",trap:"Convertește litri la m³ și minute la secunde.",source:"S02 8–9",
    calculate:([l,a,e,s,t])=>({value:l+(a-e)/s*t,substitution:String.raw`${n(l)}+\frac{(${n(a)}-${n(e)})\cdot ${n(t)}}{${n(s)}}`,steps:"Panta este "+f((a-e)/s)+" m/s, iar variația este "+f((a-e)/s*t)+" m."}),
  },
  {
    id:"pressure-slope",concept:"presiune",title:"Gaz ideal · variația instantanee a presiunii",expression: String.raw`\dot p=\frac{R_sT(\dot m_a-\dot m_e)}{V}`,
    parameters:[p("Rₛ","Constanta specifică a gazului","J/(kg·K)",287,0.000001),p("T","Temperatura absolută","K",300,0.000001),p("Δṁ","Surplus masic","kg/s",0.001),p("V","Volum","m³",0.1,0.000001)],unit:"Pa/s",
    conditions:"Gaz ideal, volum și temperatură constante.",interpretation:"Semnul indică sensul de variație în acel moment.",trap:"Folosește masă cu constanta specifică și temperatura în kelvini.",source:"S02 13–15",
    calculate:([r,t,d,v])=>({value:r*t*d/v,substitution:String.raw`\frac{${n(r)}\cdot ${n(t)}\cdot (${n(d)})}{${n(v)}}`,steps:"RₛT/V = "+f(r*t/v)+" Pa/kg."}),
  },
  {
    id:"ratio-flow",concept:"debit",title:"Raport între debite",expression: String.raw`F_2^*=rF_1`,
    parameters:[p("F₁","Debit măsurat","L/min",24,0),p("r","Raport prescris","adimensional",1.5,0)],unit:"L/min",
    conditions:"Ambele debite se exprimă pe aceeași scară fizică.",interpretation:"Este noua țintă a buclei de debit F₂.",trap:"Verifică dacă raportul dat este F₂/F₁ sau invers.",source:"S02 6–7",
    calculate:([flow,ratio])=>({value:flow*ratio,substitution:String.raw`${n(ratio)}\cdot ${n(flow)}`,steps:"Aplici raportul la debitul măsurat."}),
  },
  {
    id:"mix-steady",concept:"concentratie",title:"Amestec · concentrație la echilibru",expression: String.raw`c=\frac{F_dc_d+F_cc_c}{F_d+F_c}`,
    parameters:[p("Fd","Debit diluant","L/min",3,0),p("cd","Concentrație diluant","g/L",0,0),p("Fc","Debit concentrat","L/min",1,0),p("cc","Concentrație concentrat","g/L",80,0)],unit:"g/L",
    conditions:"Amestec omogen fără reacție, debit total pozitiv, la echilibru.",interpretation:"Media ponderată trebuie să fie între concentrațiile de intrare.",trap:"Ponderea este debitul fiecărui flux.",source:"S02 22–24",
    calculate:([fd,cd,fc,cc])=>({value:(fd*cd+fc*cc)/(fd+fc),substitution:String.raw`\frac{${n(fd)}\cdot ${n(cd)}+${n(fc)}\cdot ${n(cc)}}{${n(fd)}+${n(fc)}}`,steps:"Intrarea componentei este "+f(fd*cd+fc*cc)+" g/min. Debitul total este "+f(fd+fc)+" L/min."}),
  },
  {
    id:"pid-step",concept:"digital",title:"PID numeric · o actualizare",expression: String.raw`u_n=u_{n-1}+K_p(C_1e_n-C_2e_{n-1}+C_3e_{n-2})`,
    parameters:[p("Kp","Câștig proporțional","comandă/eroare",2,0),p("Ti","Timp de integrare","s",4,0.000001),p("Td","Timp de derivare","s",0.5,0),p("h","Pas de eșantionare","s",1,0.000001),p("eₙ","Eroare curentă","unitate eroare",1),p("eₙ₋₁","Eroare anterioară","unitate eroare",0.8),p("eₙ₋₂","Eroare de acum doi pași","unitate eroare",0.6),p("uₙ₋₁","Comanda anterioară","unitate comandă",3)],unit:"unitate comandă",
    conditions:"Integrare dreptunghiulară curentă, derivare înapoi, Ti și h pozitive. Fără saturație în această formulă.",interpretation:"Rezultatul este comanda totală la eșantionul curent.",trap:"Termenul cu eroarea cea mai veche are semn plus.",source:"S03 2–4",
    calculate:([kp,ti,td,h,e,ep,epp,up])=>{
      const c1=1+td/h+h/ti, c2=1+2*td/h, c3=td/h;
      const change=kp*(c1*e-c2*ep+c3*epp);
      return {value:up+change,substitution:String.raw`${n(up)}+${n(kp)}\bigl(${n(c1)}\cdot(${n(e)})-${n(c2)}\cdot(${n(ep)})+${n(c3)}\cdot(${n(epp)})\bigr)`,steps:"C₁="+f(c1)+", C₂="+f(c2)+", C₃="+f(c3)+". Δu="+f(change)+"."};
    },
  },
  {
    id:"cast-speed",concept:"rnsdf",title:"Turnare · referința corectată de viteză",expression: String.raw`v_c=\left(1-\frac{\Delta v}{100}\right)v^*`,
    parameters:[p("v*","Referința inițială","m/min",1.2,0),p("Δv","Reducerea relativă","%",10,0,100)],unit:"m/min",
    conditions:"Corecția este exprimată ca reducere procentuală în câmp.",interpretation:"Ținta corectată este transmisă buclei de viteză.",trap:"10% înseamnă 0,10 în relația fizică.",source:"S04 22–23",
    calculate:([v,d])=>({value:v*(1-d/100),substitution:String.raw`\left(1-\frac{${n(d)}}{100}\right)\cdot ${n(v)}`,steps:"Factorul aplicat referinței este "+f(1-d/100)+"."}),
  },
  {
    id:"cast-cooling",concept:"rnsdf",title:"Turnare · referința corectată de răcire",expression: String.raw`q_c=\left(1+\frac{\Delta q}{100}\right)q^*`,
    parameters:[p("q*","Referința inițială","L/min",100,0),p("Δq","Corecția relativă","%",15,-100,100)],unit:"L/min",
    conditions:"Corecția relativă se introduce în procente. Domeniul uzual depinde de instalație.",interpretation:"Ținta corectată este transmisă buclei de debit.",trap:"Un procent din q* se adună la q*, cu semnul corecției.",source:"S04 22–23",
    calculate:([q,d])=>({value:q*(1+d/100),substitution:String.raw`\left(1+\frac{${n(d)}}{100}\right)\cdot ${n(q)}`,steps:"Variația debitului prescris este "+f(q*d/100)+" L/min."}),
  },
  {
    id:"loop-current",concept:"masurare",title:"Conversie din 4–20 mA",expression: String.raw`x=x_{\min}+\frac{I-4}{16}(x_{\max}-x_{\min})`,
    parameters:[p("xmin","Capăt inferior","unitate de măsură",0),p("xmax","Capăt superior","unitate de măsură",10),p("I","Curent măsurat","mA",12,4,20)],unit:"unitate de măsură",
    conditions:"Traductor liniar configurat între cele două capete, I∈[4,20] mA.",interpretation:"Mărimea fizică pe scara calibrată.",trap:"4 mA reprezintă capătul inferior, chiar când acesta este nenul.",source:"S02 7, 13",
    calculate:([min,max,i])=>({value:min+(i-4)*(max-min)/16,substitution:String.raw`${n(min)}+\frac{(${n(i)}-4)\cdot(${n(max)}-${n(min)})}{16}`,steps:"Fracția intervalului este "+f((i-4)/16)+"."}),
  },
];

