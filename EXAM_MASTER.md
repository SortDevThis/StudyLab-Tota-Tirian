# Automatizări industriale · ghid de pregătire

**Începe cu SAR, PT1 și bilanțul de nivel.** În prima sesiune desenează bucla, rezolvă exemplele 1–3 și explică cu voce tare ce se schimbă la evacuare constantă. Continuă cu P/PI, PID numeric, procesele din laborator și lanțul RN–SDF. Data declarată este luni, 7 decembrie 2026. Prioritățile și întrebările sunt propuneri de studiu. Documentele și paginile se găsesc în [inventarul surselor](SOURCE_INDEX.md).

## 1. Sistem, model și reacție negativă

**Intuitiv.** Dacă într-un rezervor intră mai multă apă decât iese, nivelul urcă. Pentru menținerea țintei ai nevoie de o măsurare, o comparație și o acțiune. Controlul în buclă deschisă aplică o comandă fără să o corecteze din ieșirea măsurată. În buclă închisă regulatorul reacționează la eroare.

```text
w → [EC] → a → [RG] → c → [E] → m → [P] → y_m
z → [N] → y_z
y = y_m + y_z     y → [M] → r     a = w − r
```

**La examen.** Sistemul fizic are intrări, ieșiri, stare și condiții inițiale. Regimul liber provine din starea inițială, cu intrare nulă. Regimul forțat provine din intrare, cu stare inițială nulă. Modelul intrare–stare–ieșire liniar invariant este ẋ = Ax + Bu, y = Cx + Du. A descrie dinamica internă, B efectul intrărilor, C maparea stării spre ieșire, D canalul direct. Liniarizezi în vecinătatea unui echilibru folosind variațiile și derivatele de ordinul întâi. G(s) = Y(s)/U(s) în cazul SISO, cu condiții inițiale nule. [S01 pp. 3–12](SOURCE_INDEX.md#inventarul-surselor--automatizări-industriale)

În schema SAR a cursului, EC este elementul de comparație, RG regulatorul, E elementul de execuție, P canalul de comandă, N canalul perturbator, iar M elementul de măsurare. Calea directă are G_d = G_R·G_E·G_P, bucla G₀ = G_d·G_M. Transferul de la referință este G_w = G_d/(1+G₀), iar transferul de la perturbație este G_z = G_N/(1+G₀). N produce y_z, care se adună la y_m la ieșire. În simulatorul GUNT, Z se aplică după regulator și înaintea procesului. Acolo W = referință, X = măsurare, E = eroare, Y = comandă. [S01 pp. 8, 17–18 și S11 pp. 11–12](SOURCE_INDEX.md)

**Exemplul 1 · reacție.** G = 6/(1+2s), H = 1. Înlocuiești în G/(1+G), înmulțești sus și jos cu 1+2s și obții 6/(7+2s). Câștigul static este 6/7, T = 2/7 s, polul −3,5 s⁻¹. La treaptă de amplitudine 1, eroarea finală este 1/7. [S01 p. 17](SOURCE_INDEX.md)

## 2. Răspuns, elemente tipice și stabilitate

Treapta schimbă nivelul intrării brusc, rampa are pantă constantă, impulsul Dirac are arie unitară. Răspunsurile la treaptă și la impuls sunt răspunsul indicial și funcția pondere. Mai întâi notează amplitudinea și unitățile, apoi citește forma curbei. [S01 pp. 10–11](SOURCE_INDEX.md)

| Element | Transfer | Semn la treaptă ideală |
|---|---|---|
| P | K | Salt instantaneu |
| I | K/s | Rampă, fără platou în modelul ideal |
| D | Ks | Impuls la schimbarea ideală |
| Timp mort | K e^(−τs) | Salt întârziat cu τ [s] |
| PT1 | K/(1+Ts) | Apropiere exponențială de platou |
| PT2 | K/(1+T₁s+T₂²s²) | Forma tranzitoriului depinde de amortizare ζ = T₁/(2T₂), ωₙ = 1/T₂ |

Pentru un PT1 pornit din echilibru, Δy(t)=KΔu(1−e^(−t/T)). La t=T s-au parcurs 63,2% din **variația** totală. Dacă y₀ este nenul, adună-l. La un model LTI rațional continuu minimal, toți polii strict în semiplanul stâng asigură stabilitate asimptotică. Eroarea staționară, suprareglajul și timpul de stabilizare măsoară proprietăți diferite. [S01 pp. 12–16, S07 p. 4, S11 pp. 11, 14–16](SOURCE_INDEX.md)

**Exemplul 2 · identificare.** În manual, comanda crește de la 40 la 60 puncte procentuale, iar presiunea de la 0,5 la 0,9 bar (valori didactice). Δu=20 pp, Δp=0,4 bar ⇒ K=0,02 bar/pp. Citește momentul în care p=0,5+0,632·0,4≈0,753 bar. Dacă pragul este atins la 3 s după treaptă, T≈3 s pentru PT1 fără timp mort. [S01 p. 16 și S07 p. 4](SOURCE_INDEX.md)

## 3. Bilanțuri și aplicații

La examen urmează aceeași ordine. Identifică ieșirea, comanda, perturbația și ceea ce se acumulează. Scrie bilanțul, impune echilibrul și calculează variațiile. Dacă evacuarea crește odată cu starea, apare un mecanism fizic de autostabilizare.

| Proces | Ce se acumulează și ce măsori | Exemplu de perturbare și model | Pagini |
|---|---|---|---|
| Debit | Impulsul fluidului, debitul F [m³/s] | Schimbare de presiune sau pompă. Modele liniarizate PT1, la stand și P aproximativ dacă dinamica este rapidă. | S02 1–7, S06 3–7 |
| Nivel | Volum, L [m], secțiune S [m²]. S·dL/dt=Fₐ−Fₑ. | Evacuare constantă ⇒ I. Evacuare Fₑ=a√(2gL) ⇒ PT1 local, cu kL=Fₑ₀/(2L₀), K=1/kL și T=S/kL. | S02 8–12, S05 2–5 |
| Presiune | Masa gazului, p absolută [Pa]. La V și T constante, V/(RₛT)·dp/dt=ṁₐ−ṁₑ. | Evacuare controlată sau consumator. Dacă evacuarea crește cu p, model PT1 local. | S02 13–16, S07 2–4 |
| Temperatură | Energie, T [°C sau K, cu scară consistentă]. Flux net de entalpie = ritm de acumulare. | La amestecător se schimbă debitul produsului. La RT 040 se studiază bara cu Peltier și ventilator, T1 aproape răspunde mai rapid decât T2/T3. | S02 17–22, S08 2–4 |
| Concentrație | Cantitatea componentei, c [kg/m³] în scriere masă/volum. Vċ=F_d c_d+F_c c_c−(F_d+F_c)c. | La amestec omogen, V constant și fără reacție, c finală este media ponderată cu debitele. La reacție de ordinul I apare −kVc. | S02 22–28 |
| Turație | Dinamică electrică și mecanică, J·dω/dt=Cₘ−Cᵣ, cu ω [rad/s], cupluri [N·m]. | Generatorul încarcă motorul RT 050. Standul are prag de pornire și răspuns PT1 în experiment. | S02 28–35, S09 2–6 |
| Poziție | x(t) integrează viteza v(t), X(s)=V(s)/s la stare inițială nulă. | RT 060 are motor reversibil, ghidaj, comparator de poziție și limitatoare. Integratorul a fost observat înainte de opritoarele de cursă. | S10 1–4 |

**Exemplul 3 · rezervor.** S = 2 m², intră 0,012 m³/s, ies 0,008 m³/s, L(0)=0,50 m, evacuare constantă. (1) ΔF=0,004 m³/s. (2) dL/dt=0,004/2=0,002 m/s. (3) După 30 s, L=0,50+0,002·30=0,56 m. Crește cât timp bilanțul este pozitiv și ipotezele țin. Dacă Fₑ crește cu L, deduci în schimb S·ΔL̇+kLΔL=ΔFₐ și obții un PT1 local. [S02 pp. 8–10](SOURCE_INDEX.md)

**Exemplul 4 · amestec.** Fd=3 L/min, cd=0 g/L, Fc=1 L/min, cc=80 g/L. La echilibru, 0=3·0+1·80−(3+1)c. Intră 80 g/min, ies 4 L/min ⇒ c=20 g/L. Verificare, 20 este între 0 și 80. [S02 pp. 22–24](SOURCE_INDEX.md)

## 4. Regulatoare, cascadă și măsurare

- **P** reacționează la eroarea prezentă. La un PT1 cu câștig static finit, o treaptă poate lăsa abatere finală. Un integrator ideal închis cu P și reacție unitară urmărește o treaptă fără eroare finală, pentru Kp·K>0 și fără perturbări sau limite.
- **I** acumulează aria erorii. Un PI stabil, cu referință realizabilă și actuator nesaturat la echilibru, poate elimina abaterea constantă în exemplele cu PT1. Integrarea prea agresivă poate deteriora tranzitoriul.
- **D** reacționează la panta erorii. Zgomotul și treptele pot produce comenzi mari, de aceea filtrarea și locul derivării contează.
- În forma ideală R(s)=Kp(1+1/(Ti·s)+Td·s), Ti și Td sunt în secunde. Tn și Tv sunt denumirile GUNT. Tn=0 dezactivează I în programul standului. Formula matematică se aplică cu Ti>0 când I este activă.
- **Cascadă**. Regulatorul exterior al nivelului fixează referința debitului. Bucla de debit, mai rapidă, corectează devreme o perturbare măsurată de traductorul intern. Pentru turație, bucla internă este adesea de curent. **Raport**. F₂*=rF₁. **Compensare**. Folosești o perturbare măsurabilă pentru a anticipa efectul.
- **Reglare în puncte**. Două niveluri de comandă și praguri distincte reduc comutarea rapidă. La RT 040 pot exista stări încălzire, neutru și răcire. Traductorul transformă variabila fizică într-un semnal utilizabil. Convertorul adaptează semnalul, actuatorul influențează fizic procesul. Intervalul 4–20 mA se convertește liniar după scara senzorului.

[S02 pp. 4–7, 11–13, 16, 19–22, 27–28, 35, S08 pp. 7–9, S11 pp. 5–12](SOURCE_INDEX.md)

**Exemplul 5 · P pe integrator.** P(s)=0,25/s și dorești T=2 s. Aplici T=1/(Kp·0,25) ⇒ Kp=2 în unitățile compatibile cu intrarea și ieșirea. Polul rezultă −0,5 s⁻¹. Pentru un PI de acordare după curs pe Kᴳe^(−τs)/(1+Tᴳs), la perturbații, S02 p. 16 dă Ti≈0,8τ+0,5Tᴳ și Kp≈0,6Tᴳ/(τKᴳ). Cere τ>0 și model valid în regiunea de lucru. [S02 pp. 11, 16](SOURCE_INDEX.md)

## 5. Conducere numerică și ierarhie

**Intuitiv.** Eșantionezi procesul la fiecare h secunde. Regulatorul local corectează abaterile, identificarea actualizează reprezentarea procesului, optimizarea alege ținte admisibile mai bune. SC (*supervisory control*) transmite referințe către regulatoare. DDC (*direct digital control*) calculează și transmite direct comenzile la elementele de execuție.

**PID incremental.** Cu integrare dreptunghiulară folosind eroarea curentă și derivare înapoi:
uₙ=uₙ₋₁+Kp(C₁eₙ−C₂eₙ₋₁+C₃eₙ₋₂), unde C₁=1+Td/h+h/Ti, C₂=1+2Td/h, C₃=Td/h. Coeficienții sunt adimensionali. Termenul cu +eₙ₋₂ vine din a doua diferență. Eșantionarea și cuantizarea afectează rezoluția, iar diferența împărțită la h poate amplifica variațiile de măsurare.

**Exemplul 6.** h=1 s, Ti=4 s, Td=0,5 s, Kp=2, erori succesive curentă/anterioară/veche = 1 / 0,8 / 0,6, ultima comandă 3. C₁=1,75, C₂=2, C₃=0,5. Δu=2(1,75−1,60+0,30)=0,9 ⇒ uₙ=3,9. Dacă Td=0, a treia eroare nu mai intervine.

**Identificare și optimizare.** Alegi structura, estimezi parametrii, validezi asemănarea la predicție sau răspuns, apoi actualizezi dacă procesul se schimbă. Optimizarea minimizează un criteriu sub restricții. Un sistem mare poate fi împărțit în subprobleme. Coordonarea prin multiplicatori ajustează prețuri de cuplare, cu soluții intermediare posibil inadmisibile. Coordonarea prin model impune intrări de cuplare local, obținând admisibilitate intermediară în formularea cursului. Metodele de integrare din curs includ ponderarea parametrică, partiționarea recursivă, restricțiile adiționale, min–max și sensibilitatea.

[S03 pp. 1–18](SOURCE_INDEX.md)

## 6. Turnare continuă, rețele neuronale și fuzzy

**Intuitiv.** Cristalizorul formează o crustă solidă la exterior. Răcirea secundară continuă solidificarea. O fisură poate genera un tipar termic care se deplasează între senzori. Rețeaua recunoaște tiparul, sistemul fuzzy folosește decizia și starea procesului pentru a ajusta referințele.

```text
Oală → distribuitor → cristalizor → răcire secundară → extragere/îndreptare → tăiere
                           │
                    senzori termici → RSD → RS → RN (0/1)
                                                  ↓
                       q, v, T, RT → SDF → Δq, Δv → referințe locale
```

**La examen.** RSD prelucrează variația temporală la senzori, RS examinează distribuția spațială. RN=0 selectează baza de prevenție (225 reguli, q, v, T, RT), RN=1 baza pentru fisură detectată (75 reguli, q, v, T). RT este riscul tehnologic în acest context. Într-un SDF, fuzificarea atribuie grade μ∈[0,1], inferența combină regulile, defuzificarea produce o comandă numerică. Gradul μ exprimă compatibilitatea cu termenul lingvistic. Sistemul corectează prioritar debitul de răcire și apoi viteza, pentru a limita pierderea de productivitate. PLC implementează și comunică decizia, SCADA permite supraveghere și intervenție. [S04 pp. 1–5, 7–25](SOURCE_INDEX.md)

**Exemplul 7.** v*=1,20 m/min, q*=100 L/min, Δv=10%, Δq=15%, corecții relative. v_c=(1−0,10)·1,20=1,08 m/min, q_c=(1+0,15)·100=115 L/min. Spune ce mărimi se transmit regulatoarelor locale. [S04 pp. 22–23](SOURCE_INDEX.md)

## Întrebări propuse pentru autoevaluare

1. Desenează un SAR și dedu transferurile de la referință și de la perturbația adăugată la intrarea procesului. Verifică semnul din numitor. [S01 pp. 8, 17–18](SOURCE_INDEX.md)
2. Pe două curbe, una rampă și una cu platou, identifică modelele și mărimea măsurabilă pentru a afla K. [S01 pp. 14–16](SOURCE_INDEX.md)
3. Explică de ce un rezervor poate fi I sau PT1 și de ce constatarea din RT 010 este legată de test. [S02 pp. 8–12, S05 pp. 4–5](SOURCE_INDEX.md)
4. Explică ce observi la T1 și T3 pentru aceeași comandă Peltier. [S08 pp. 3–4](SOURCE_INDEX.md)
5. De ce scăderea Ti schimbă performanța PI și ce limită fizică poate împiedica atingerea țintei? [S02 pp. 4–6, S06 pp. 9–12](SOURCE_INDEX.md)
6. Calculează uₙ numeric și justifică semnul ultimei erori. [S03 pp. 2–4](SOURCE_INDEX.md)
7. Cine calculează comanda în SC și în DDC? [S03 pp. 17–18](SOURCE_INDEX.md)
8. Cum se propagă informația de la senzori până la referințele corectate? Descrie cele două baze. [S04 pp. 12–23](SOURCE_INDEX.md)

## Greșeli frecvente

Semnul de feedback schimbat, ieșirea confundată cu comanda GUNT, condiții inițiale omise, 63,2% aplicat la valoarea absolută, mărimi normalizate folosite ca valori fizice, debit volumic confundat cu debit masic, μ confundat cu probabilitatea, Δq în procente introdus direct, Ti=0 utilizat într-un numitor, acordare reală dedusă dintr-un grafic didactic. Vezi comparația cu notițele în [SOURCE_INDEX.md](SOURCE_INDEX.md).

## Plan pentru weekend

| Sesiune | Sâmbătă, 5 decembrie | Duminică, 6 decembrie |
|---|---|---|
| 1 | 45 min diagnostic, SAR și transferuri | 45 min PID numeric, identificare, SC/DDC |
| 2 | 60 min PT1, nivel I/PT1, grafice și bilanț | 45 min turnare continuă, RN–SDF, PLC |
| 3 | 45 min P/PI/PID și comparații de procese | 60 min simulare pedagogică și corectare |
| 4 | 25 min reproducerea schemelor și formulelor fără suport | 45 min remediere, apoi 25 min autoevaluare orală |

Pauze de 5 min după sesiuni de 25 min, 10 min după 45 min, 10–15 min după 60 min. Pune o masă și o pauză mai lungă între blocuri. Rezervă aproximativ opt ore de somn în fiecare noapte. Poți comprima un bloc la 25 min folosind 5 min explicație, 13 min calcul, 7 min verificare. Cu 45 min ai loc pentru un exemplu nou, iar cu 60 min adaugi o simulare și o explicație orală.

## Ultima oră

- **0–15 min.** Desenează SAR și cascada. Spune ce sunt W/X/E/Y/Z și recalculează G/(1+GH).
- **15–30 min.** Scrie S·L̇=Fₐ−Fₑ, I vs. PT1, Δy(T)=0,632KΔu. Fă un calcul numeric cu unități.
- **30–45 min.** Spune când P lasă eroare, când PI o poate elimina, scrie incrementalul și compară SC cu DDC.
- **45–55 min.** Reconstituie RN–SDF și corecțiile q/v din memorie.
- **55–60 min.** Răspunde din nou la cele mai frecvente două greșeli ale tale.
