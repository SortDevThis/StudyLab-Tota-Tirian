export type Point = readonly [x: number, y: number];
export type Port = "left" | "right" | "top" | "bottom";

export interface Block {
  name: string;
  notation?: string;
  role: string;
  x: number;
  y: number;
}

export interface Signal {
  from: number;
  to: number;
  label?: string;
  fromPort: Port;
  toPort: Port;
  fromOffset: number;
  via: Point[];
}

export interface Scheme {
  title: string;
  concept: string;
  source: string;
  evidence: string;
  height?: number;
  blocks: Block[];
  signals: Signal[];
  order: number[];
  target: number;
  glossary?: [notation: string, name: string][];
}

type Component = [notation: string | undefined, name: string, role: string];
const block = ([notation, name, role]: Component, x: number, y = 110): Block => ({notation, name, role, x, y});
const signal = (from: number, to: number, label?: string, fromPort: Port = "right", toPort: Port = "left", via: Point[] = [], fromOffset = 0): Signal =>
  ({from, to, label, fromPort, toPort, via, fromOffset});
const row = (components: Component[]) => components.map((component, idx) =>
  block(component, 77 + idx * (826 / (components.length - 1))));

function chain(
  title: string, concept: string, source: string, evidence: string, nodes: Component[], target: number, arrows: string[] = [],
): Scheme {
  return {
    title, concept, source, evidence, blocks: row(nodes), height: 190,
    signals: nodes.slice(1).map((_, i) => signal(i, i + 1, arrows[i])), order: nodes.map((_, i) => i), target,
  };
}

interface Stand {
  title: string;
  concept: string;
  source: string;
  evidence: string;
  actuator: Component;
  plant: Component;
  sensor: Component;
  measured: string;
  perturbation?: { component: Component; affects: 1 | 2; description: string };
}

function stand({title, concept, source, evidence, actuator, plant, sensor, measured, perturbation}: Stand): Scheme {
  const x = [92, 345, 598, 851];
  const components: Component[] = [
    ["PC · PID", "calculator și regulator", "Calculatorul implementează regulatorul extern al standului. El compară referința W cu măsurarea și calculează semnalul Y."],
    actuator, plant, sensor,
  ];
  const blocks = components.map((component, idx) => block(component, x[idx], 90));
  const signals = [
    signal(0, 1, "Y"), signal(1, 2), signal(2, 3),
    signal(3, 0, measured, "bottom", "bottom", [[x[3], 246], [x[0], 246]]),
  ];
  if (perturbation) {
    const targetX = x[perturbation.affects];
    blocks.push(block(perturbation.component, targetX, 183));
    signals.push(
      signal(0, 4, "Z", "bottom", "left", [[x[0] + 35, 183]], 35),
      signal(4, perturbation.affects, undefined, "top", "bottom"),
    );
  }
  const glossary: [string, string][] = [["W", "referință"], [measured, "măsurare transmisă regulatorului"], ["Y", "comandă"]];
  if (perturbation) glossary.push(["Z", perturbation.description]);
  return {title, concept, source, evidence, blocks, signals, order: [0, 1, 2, 3], target: 3, height: 280, glossary};
}

export const diagrams: Record<string, Scheme> = {
  sar: {
    title: "Reacție negativă · schema SAR din curs", concept: "sar", source: "S01 7–8, 18", height: 300,
    evidence: "S01, schema SAR, pp. 8 și 18. Calea de comandă trece prin RG, E și P. Perturbația z trece prin N, iar contribuția y_z se adună cu y_m la ieșire. D.A. înseamnă dispozitiv de automatizare, iar P.T. proces tehnic. Litera E numește aici elementul de execuție. În figura GUNT, E denumește eroarea, iar perturbarea intră înainte de proces.",
    blocks: [
      block(["w", "referință", "Valoarea prescrisă. Intră cu semn pozitiv în EC."], 77, 125),
      block(["EC", "element de comparație", "Compară referința w cu semnalul de reacție r. La ieșire apare abaterea a = w − r."], 214, 125),
      block(["RG", "regulator", "Transformă abaterea a în comanda c."], 351, 125),
      block(["E", "element de execuție", "Transformă comanda c în mărimea de execuție m, aplicată procesului."], 488, 125),
      block(["P", "canal de comandă", "Canalul din procesul tehnic prin care m contribuie la ieșire, prin y_m."], 625, 125),
      block(["Σ", "sumator la ieșire", "Adună contribuția de comandă y_m și contribuția perturbatoare y_z."], 762, 125),
      block(["M", "element de măsurare", "Măsoară ieșirea y și trimite semnalul de reacție r la elementul de comparație."], 351, 235),
      block(["y", "ieșire", "Mărimea reglată, suma contribuțiilor y_m și y_z."], 899, 125),
      block(["z", "perturbație", "Intrarea perturbatoare a canalului N."], 488, 43),
      block(["N", "canal perturbator", "Transformă z în contribuția y_z la ieșire."], 625, 43),
    ],
    signals: [
      signal(0, 1, "+"), signal(1, 2, "a"), signal(2, 3, "c"), signal(3, 4, "m"), signal(4, 5, "yₘ"), signal(5, 7),
      signal(7, 6, "y", "bottom", "right", [[899, 235]]),
      signal(6, 1, "r (−)", "left", "bottom", [[214, 235]]),
      signal(8, 9), signal(9, 5, "y_z", "right", "top", [[762, 43]]),
    ],
    order: [0, 1, 2, 3, 4, 5, 7], target: 6,
    glossary: [["a", "abatere"], ["c", "comanda regulatorului"], ["m", "mărime de execuție"],
      ["r", "semnal de reacție"], ["yₘ", "contribuție prin P"], ["y_z", "contribuție prin N"]],
  },
  gunt: {
    title: "Bucla simulatorului GUNT", concept: "sar", source: "S11 11–12", height: 242,
    evidence: "S11, fig. 2.6. Canalul Z intervine în semnalul de comandă înainte de G_S. În experimentul StudyLab perturbarea are semn: o valoare negativă a lui Z reduce intrarea în proces. Scările experimentului sunt normalizate. Îndrumarul GUNT exprimă Y și Z în procente.",
    blocks: [
      block(["W", "referință", "Valoarea prescrisă a mărimii urmărite."], 78, 118),
      block(["Σ (+,−)", "comparator", "Formează eroarea E = W − X."], 242, 118),
      block(["G_R(s)", "regulator", "Calculează semnalul de comandă Y."], 406, 118),
      block(["Σ", "intrarea procesului", "Aici se aplică perturbația pe semnalul de comandă."], 570, 118),
      block(["G_S(s)", "proces simulat", "Reprezintă dinamica procesului."], 734, 118),
      block(["X", "ieșire măsurată", "Se întoarce direct în comparator în schema simulatorului."], 898, 118),
      block(["Z", "perturbație", "Se aplică între regulator și proces."], 570, 43),
    ],
    signals: [
      signal(0, 1), signal(1, 2, "E"), signal(2, 3, "Y"), signal(3, 4), signal(4, 5),
      signal(5, 1, "X (−)", "bottom", "bottom", [[898, 211], [242, 211]]),
      signal(6, 3, undefined, "bottom", "top"),
    ],
    order: [0, 1, 2, 3, 4, 5], target: 3,
    glossary: [["E", "eroarea W − X"], ["Y", "comandă"], ["X", "ieșire"], ["Z", "perturbație"]],
  },
  tank: stand({
    title: "RT 010 · Lanțul de reglare a nivelului", concept: "nivel", source: "S05 2–3",
    evidence: "Fig. 1 numerotează ansamblul și traseul de presiune. Fig. 2 separă comanda Y către pompă de Z către electrovalva de evacuare. Desenul de aici urmărește semnalele de reglare.",
    actuator: ["2", "pompă", "Electropompa submersibilă alimentează rezervorul de nivel."],
    plant: ["3", "rezervor de nivel", "Volumul se schimbă în funcție de diferența dintre debitele de intrare și ieșire."],
    sensor: ["4", "furtun de presiune", "Furtunul transmite presiunea coloanei de lichid către senzorul intern. Senzorul furnizează măsurarea nivelului, X."],
    measured: "X", perturbation: {component: ["6", "electrovalvă de evacuare", "Modifică debitul evacuat din rezervor."], affects: 2, description: "comanda evacuării"},
  }),
  rt020: stand({
    title: "RT 020 · Lanțul de reglare a debitului", concept: "debit", source: "S06 2–4",
    evidence: "În fig. 2, Y merge la supapa (8), iar Z la motorul pompei (2). Textul de la pp. 3–4 folosește neuniform «acționare» și Y în descrierea încercărilor. Configurația desenată urmează traseul grafic, iar observațiile experimentale trebuie citite în contextul testului.",
    actuator: ["8", "supapă de reglare", "Electrovalva proporțională primește Y în fig. 2 și influențează debitul."],
    plant: [undefined, "Circuit de apă", "Pompa recirculă apa din rezervor prin conducte. Diagrama urmărește legăturile funcționale."],
    sensor: ["F · 7", "debitmetru cu turbină", "Transformă debitul în impulsuri cu frecvență proporțională. Furnizează X."],
    measured: "X", perturbation: {component: ["M · 2", "motorul pompei", "În fig. 2, semnalul Z variază alimentarea pompei și perturbă debitul."], affects: 2, description: "perturbare prin pompă"},
  }),
  rt030: stand({
    title: "RT 030 · Lanțul de reglare a presiunii", concept: "presiune", source: "S07 2–3",
    evidence: "Schema urmează fig. 2 și numerotarea din fig. 1. Panoul standului din fig. 1 indică RT 030; legenda tipărită a acelei imagini folosește RT 310.",
    actuator: ["1", "compresor", "Compresorul, antrenat de motorul comandat prin Y, introduce aer."],
    plant: ["2", "vas de presiune", "Vasul acumulează aer și are supapa de depresurizare (5)."],
    sensor: ["P · 3", "senzor de presiune", "Senzorul de presiune furnizează X. Manometrul (4) este indicația locală."],
    measured: "X", perturbation: {component: ["6", "electrovalvă", "Adaugă o cale de evacuare pentru a crea perturbarea."], affects: 2, description: "comanda electrovalvei de perturbare"},
  }),
  rt040: stand({
    title: "RT 040 · Lanțul de reglare termică", concept: "termic", source: "S08 2–4",
    evidence: "Fig. 2 arată trei canale de măsurare X1–X3 și comutarea lor către regulator. Locurile T1, T2 și T3 sunt capătul apropiat de Peltier, mijlocul și capătul îndepărtat al barei.",
    actuator: ["2", "element Peltier", "Încălzește sau răcește un capăt al barei în funcție de semnul comenzii Y."],
    plant: ["3", "bară în tub termoizolant", "Transportă căldura și introduce inerție termică."],
    sensor: ["T1, T2, T3 · 5", "senzori PTC", "T1, T2 și T3 furnizează canalele X1, X2 și X3. Pentru reglare se selectează unul dintre ele."],
    measured: "X1 / X2 / X3", perturbation: {component: ["M · 1", "ventilator", "Ventilatorul, acționat prin Z, modifică răcirea."], affects: 2, description: "comanda ventilatorului"},
  }),
  rt050: stand({
    title: "RT 050 · Lanțul de reglare a turației", concept: "actionari", source: "S09 2–3",
    evidence: "Fig. 2 separă motorul M, generatorul G și senzorul S. Fig. 1 le identifică prin numerele (1), (4) și (2).",
    actuator: ["M · 1", "motor de curent continuu", "Produce cuplu pentru rotor, în funcție de Y."],
    plant: ["3", "rotor / volantă", "Stochează energie mecanică. Generatorul de la capătul arborelui poate aplica sarcină."],
    sensor: ["S · 2", "senzor de turație", "Senzorul inductiv furnizează impulsuri pentru determinarea turației X."],
    measured: "X", perturbation: {component: ["G · 4", "generator", "Generatorul și circuitul lui de sarcină creează cuplul rezistent."], affects: 2, description: "comanda sarcinii generatorului"},
  }),
  rt060: stand({
    title: "RT 060 · Lanțul de reglare a poziției", concept: "actionari", source: "S10 2–3",
    evidence: "Fig. 2 folosește M pentru motor și Pos pentru măsurarea poziției. Fig. 1 numerotează carul de poziționare și dispozitivul rotativ de codificare.",
    actuator: ["M · 1", "motor reversibil", "Deplasează carul în ambele direcții prin transmisie."],
    plant: ["2", "car de poziționare", "Se deplasează până la limitele mecanice ale cursei."],
    sensor: ["Pos · 5", "dispozitiv de codificare", "Dispozitivul rotativ furnizează poziția X."], measured: "X",
  }),
  cascade: {
    title: "Cascadă temperatură–debit", concept: "termic", source: "S02 21–22", height: 286,
    evidence: "Fig. 2.11. TRC trimite referința către FRC; bucla internă măsoară debitul Fₐ al agentului termic, iar cea externă măsoară temperatura Tₑ. Produsul intră pe ramura Fₚ, Tₚ. Măsurarea și compensarea debitului produsului apar în structura distinctă din fig. 2.12.",
    blocks: [
      block(["Tₑ₀", "temperatură prescrisă", "Intrarea pozitivă a regulatorului exterior."], 77, 122),
      block(["TRC", "regulator de temperatură", "Compară temperatura prescrisă Tₑ₀ cu temperatura de ieșire Tₑ și prescrie debitul agentului termic."], 214, 122),
      block(["FRC", "regulator de debit", "Compară referința primită de la TRC cu debitul măsurat Fₐ."], 351, 122),
      block([undefined, "Element de execuție", "Vana modifică debitul agentului termic."], 488, 122),
      block(["Fₐ, Tₐ", "agent termic", "Debitul Fₐ se măsoară înainte de amestecător. Tₐ este temperatura agentului."], 625, 122),
      block([undefined, "Amestecător", "Agentul termic și produsul intră în amestecător. Temperatura Tₑ este mărimea reglată."], 762, 122),
      block(["Fₑ, Tₑ", "amestec la ieșire", "Tₑ este temperatura de ieșire măsurată în bucla externă; Fₑ este debitul de ieșire."], 899, 122),
      block(["Fₚ, Tₚ", "produs la intrare", "Debitul și temperatura produsului intră în bilanț; variația debitului produsului perturbă bucla de temperatură."], 762, 41),
    ],
    signals: [
      signal(0, 1, "+"), signal(1, 2, "Referință debit"), signal(2, 3), signal(3, 4), signal(4, 5), signal(5, 6),
      signal(4, 2, "Fₐ (−)", "bottom", "bottom", [[625, 193], [351, 193]]),
      signal(6, 1, "Tₑ (−)", "bottom", "bottom", [[899, 249], [214, 249]]),
      signal(7, 5, undefined, "bottom", "top"),
    ], order: [0, 1, 2, 3, 4, 5, 6], target: 2,
  },
  hierarchy: {
    title: "Nivelurile ierarhice de conducere", concept: "ierarhie", source: "S03 1–2", height: 242,
    evidence: "Schema ierarhică de la p. 1 leagă identificarea, optimizarea și nivelul local. Cursul desenează mai multe regulatoare C₁…Cₙ și referințele rᵢ*. Aici este arătat un canal reprezentativ. Schemele SC și DDC de la p. 17 sunt tratate separat.",
    blocks: row([
      [undefined, "Identificare", "Estimează modelul de conducere folosind datele măsurate."],
      [undefined, "Optimizare", "Calculează regimul optim de funcționare pentru modelul identificat."],
      ["Cᵢ", "regulator local", "Primește referința optimă rᵢ* și reglează local procesul."],
      [undefined, "Proces", "Furnizează datele de ieșire, împreună cu informațiile de perturbare folosite la identificare."],
    ]),
    signals: [
      signal(0, 1, "Model"), signal(1, 2, "rᵢ*"), signal(2, 3),
      signal(3, 2, undefined, "bottom", "bottom", [[903, 175], [77 + 2 * 826/3, 175]]),
      signal(3, 0, "y, z", "bottom", "bottom", [[903, 211], [77, 211]]),
    ], order: [0, 1, 2, 3], target: 1,
  },
  sc: {
    title: "SC · conducere supervizată", concept: "ierarhie", source: "S03 17–18", height: 215,
    evidence: "S03, p. 17, fig. a. Calculatorul transmite valorile de referință regulatoarelor convenționale C₁…Cₙ. Traseul arată un canal reprezentativ și păstrează reglarea locală.",
    blocks: row([
      [undefined, "Calculator", "Calculează referința optimă."],
      ["Cᵢ", "regulator local", "Primește referința, măsoară ieșirea local și comandă procesul."],
      [undefined, "Proces", "Buclele locale mențin valorile prescrise."],
    ]),
    signals: [signal(0, 1, "Referință"), signal(1, 2, "Comandă"), signal(2, 1, "Măsurare", "bottom", "bottom", [[903, 184], [490, 184]])],
    order: [0, 1, 2], target: 1,
  },
  ddc: {
    title: "DDC · conducere numerică directă", concept: "ierarhie", source: "S03 17–18", height: 215,
    evidence: "S03, p. 17, fig. b. Calculatorul de proces primește direct ieșirea y și trimite comanda u elementelor de execuție.",
    blocks: [
      block([undefined, "Calculator de proces", "Implementează algoritmul numeric de reglare și generează comanda u."], 255),
      block([undefined, "Proces", "Primește comanda u și furnizează ieșirea măsurată y."], 725),
    ],
    signals: [signal(0, 1, "u"), signal(1, 0, "y", "bottom", "bottom", [[725, 184], [255, 184]])],
    order: [0, 1], target: 0,
    glossary: [["u", "comandă"], ["y", "ieșire"]],
  },
  digital: {
    title: "Calculul PID numeric incremental", concept: "digital", source: "S03 3–4", height: 269,
    evidence: "Fig. 1 arată întârzierile h și ramurile ponderate. Relația (13) stabilește semnele +C₁, −C₂, +C₃ și factorul K_R. Δuₙ este incrementul. Comanda uₙ rezultă prin adunare la uₙ₋₁ în relația (11).",
    blocks: [
      block(["eₙ", "eroare curentă", "Eroarea eșantionată la pasul n."], 92, 51),
      block(["h", "întârziere cu un pas", "Păstrează eroarea de la pasul precedent."], 283, 51),
      block(["h", "întârziere cu un pas", "Mai întârzie semnalul cu o perioadă de eșantionare."], 474, 51),
      block(["C₁", "ponderea erorii curente", "Contribuția este +C₁eₙ."], 92, 135),
      block(["−C₂", "ponderea erorii anterioare", "Contribuția este −C₂eₙ₋₁, conform relației (13)."], 283, 135),
      block(["C₃", "ponderea erorii vechi", "Contribuția este +C₃eₙ₋₂."], 474, 135),
      block(["Σ", "suma ponderată", "Adună algebric cele trei contribuții."], 619, 191),
      block(["K_R", "factor proporțional", "Notează câștigul regulatorului în S03. În calculatorul StudyLab apare drept Kp."], 764, 191),
      block(["Δuₙ", "incrementul comenzii", "Se adună la uₙ₋₁ pentru a determina uₙ."], 909, 191),
    ],
    signals: [
      signal(0, 1), signal(1, 2, "eₙ₋₁"), signal(0, 3, undefined, "bottom", "top"),
      signal(1, 4, "eₙ₋₁", "bottom", "top"), signal(2, 5, "eₙ₋₂", "bottom", "top"),
      signal(3, 6, undefined, "bottom", "bottom", [[92, 246], [619, 246]]),
      signal(4, 6, undefined, "bottom", "left", [[283, 213], [533, 213], [533, 191]]),
      signal(5, 6, undefined, "bottom", "top", [[474, 163], [619, 163]]),
      signal(6, 7), signal(7, 8),
    ],
    order: [0, 3, 6, 7, 8], target: 4,
  },
  casting: chain("Instalația de turnare continuă", "turnare", "S04 1, 3–5",
    "Fig. 1.1 și descrierea instalației. Traseul fizic sintetizează etapele și păstrează denumirile din curs. Procesul de solidificare începe în cristalizor și continuă după ieșirea din el.", [
      [undefined, "Oală de turnare", "Primește oțelul elaborat și alimentează distribuitorul."],
      [undefined, "Distribuitor", "Alimentează cristalizoarele și servește drept capacitate tampon."],
      [undefined, "Cristalizor", "Inițiază formarea crustei solide pe exterior."],
      [undefined, "Răcire secundară", "Continuă solidificarea după ieșirea din cristalizor."],
      [undefined, "Role suport", "Susțin și ghidează firul turnat."],
      [undefined, "Punct de tăiere", "Semifabricatul este separat după lungimea dorită."],
    ], 2),
  rn: chain("Detecția multi-neuronală a fisurii", "rn", "S04 12–13",
    "S04, fig. 3.18. Sunt reprezentate canale paralele pentru rândurile de senzori. Aici se urmărește traseul reprezentativ de la semnalele unui rând până la decizie.", [
      [undefined, "Senzori pe cristalizor", "Măsoară variațiile de temperatură la diferite poziții."],
      ["RSD", "rețea serie-dinamică", "Prelucrează variația temporală de temperatură de la un senzor."],
      ["RS", "rețea spațială", "Primește ieșirile RSD ale senzorilor adiacenți de pe același rând."],
      ["{0, 1}", "detecție", "Rezultatul sistemului neuronal indică absența sau prezența unei fisuri detectate."],
    ], 2),
  fuzzy: chain("Configurația unui regulator fuzzy", "fuzzy", "S04 19–20",
    "Fig. 4.3 prezintă regulatorul fuzzy generic. Variabilele sunt w și y la intrare, x după fuzificare, u după inferență și u* după defuzificare. Intrările q, v, T, RT apar în aplicația RN–SDF, fig. 4.2.", [
      ["w, y", "referință și măsurare", "Mărimile numerice de intrare ale regulatorului generic."],
      [undefined, "Fuzificare", "Transformă valorile numerice în variabile fuzzy."],
      [undefined, "Inferență", "Aplică regulile la datele fuzificate și produce mulțimea fuzzy de ieșire u."],
      [undefined, "Defuzificare", "Transformă mulțimea fuzzy u într-o valoare numerică."],
      ["u*", "comandă numerică", "Valoare care poate fi aplicată elementului de execuție."],
    ], 2, ["", "x", "u"]),
  rnsdf: {
    title: "Ansamblul de detecție RN–SDF", concept: "rnsdf", source: "S04 17–18, 22–23", height: 265,
    evidence: "Fig. 4.1–4.2 separă senzorii de perete ai cristalizorului de T, temperatura oțelului în distribuitor. RN=0 selectează baza 0, cu RT, iar RN=1 selectează baza 1, fără RT. Fig. 5.1 și relațiile (5.1)–(5.2) arată calculul referințelor pentru buclele locale.",
    blocks: [
      block([undefined, "Senzori de temperatură", "Măsoară temperatura pe pereții cristalizorului."], 95, 92),
      block(["RN", "rețea neuronală", "Procesează tiparele de temperatură cu RSD și RS. Semnalul de ieșire indică dacă rețeaua a detectat o fisură."], 287, 92),
      block(["SDF", "sistem de decizie fuzzy", "Alege baza de reguli folosind decizia RN și calculează corecțiile relative Δq și Δv."], 490, 92),
      block(["q_c, v_c", "referințe corectate", "Blocurile de calcul aplică factorii de corecție asupra referințelor q* și v*."], 694, 92),
      block([undefined, "Bucle locale", "Urmăresc referințele corectate când comutatoarele K₁, K₂ selectează conducerea actualizată."], 900, 92),
      block(["q, v, T, RT", "mărimi pentru decizie", "Intrările fizice ale SDF. RT este folosit doar dacă RN = 0."], 490, 204),
      block(["q*, v*", "referințe inițiale", "Valori prescrise de conducerea convențională înainte de aplicarea corecțiilor."], 694, 204),
    ],
    signals: [
      signal(0, 1), signal(1, 2, "{0, 1}"), signal(2, 3, "Δq, Δv"), signal(3, 4),
      signal(5, 2, undefined, "top", "bottom"), signal(6, 3, undefined, "top", "bottom"),
    ],
    order: [0, 1, 2, 3, 4], target: 2,
    glossary: [["q", "debit de apă de răcire primară"], ["v", "viteză de turnare"], ["T", "temperatura din distribuitor"],
      ["RT", "risc tehnologic"], ["Δq", "corecția debitului"], ["Δv", "corecția vitezei"]],
  },
};

