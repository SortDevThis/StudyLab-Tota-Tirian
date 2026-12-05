# Inventarul surselor · Automatizări industriale

Materialele provin din directorul de curs `tota-tirian`. Titlul disciplinei și titularul, Gelu-Ovidiu Tirian, apar pe coperta S01. ID-urile de mai jos sunt folosite în ghid și aplicație. Paginile sunt cele fizice din PDF, de la 1.

| ID și document | Tip / capitol | Concepte și pagini relevante | Prioritate | Analiză | Extragere |
|---|---|---|---|---|---|
| S01 · Cap1- Notiuni recapitulative.pdf (18 p.) | Curs C1 | sisteme și semnale (3–5, 10–11), SAC/SAR (5–8), stare și liniarizare (9–10), Laplace și frecvență (11–13), elemente și interconectări (14–18) | P0 | Text + pagini randate | Notație matematică fragmentată |
| S02 · Cap 2. Reglarea param din procesele industriale.pdf (35 p.) | Curs C2 | debit (1–7), nivel (8–13), presiune (13–16), temperatură (17–22), concentrație (22–28), acționări (28–35) | P0 | Text + pagini randate | Indici fragmentați, neuniformități de notație |
| S03 · Cap 3. Niveluri de automatizare.pdf (18 p.) | Curs C3 | ierarhie (1–2), PID numeric (2–7), identificare (7–8), optimizare (8–14), integrare (14–17), SC/DDC (17–18) | P0/P1 | Text + pagini randate | Semne ambigue în relațiile PID, verificate în imagine și prin derivare |
| S04 · Cap 4.1.Sisteme neconventionale de conducere a proceselor metalurgice1.pdf (25 p.) | Curs C4 | instalație (1–5), detecție termică și RN (7–13), SDF (13–20), integrare PLC/SCADA (21–25) | P0/P1 | Text + pagini randate | Paginile 2, 6, 15 goale. Numerotare tipărită neuniformă |
| S05 · Lucrarea 1 Controlul nivelului de lichid.pdf (11 p.) | Lab L1 | RT 010 (1–3), identificare I și P/PI (4–8), PID și perturbare (8–9), două puncte și referat (9–11) | P0 | Text + pagini randate | Grafice raster |
| S06 · Lucrarea 2 Controlul debitului.pdf (14 p.) | Lab L2 | RT 020 (1–4), identificare P/PT1 (5–7), P/PI (7–12), două puncte și referat (13) | P0/P1 | Text + pagini randate | p. 8 grafic fără text extras, p. 14 doar număr |
| S07 · Lucrarea 3 Controlul presiunii.pdf (9 p.) | Lab L3 | RT 030 (1–3), PT1 și P (4–5), PI (5–7), două puncte și referat (8–9) | P0/P1 | Text + pagini randate | Titlu intern și legendă inconsecvente |
| S08 · Lucrarea 4 Controlul temperaturii.pdf (10 p.) | Lab L4 | RT 040 și T1–T3 (1–4), P/PID (5–7), trei puncte și referat (7–9) | P0/P1 | Text + pagini randate | p. 10 doar număr, grafice raster |
| S09 · Lucrarea 5 Controlul vitezei.pdf (9 p.) | Lab L5 | RT 050 și prag (1–3), sarcină și PT1 (4–6), PI/PID și referat (7–9) | P1 | Text + pagini randate | Grafice raster |
| S10 · Lucrarea 6 Controlul pozitiei liniare.pdf (7 p.) | Lab L6 | RT 060, măsurare, limitatoare și model I (1–4), P/PI/PID, referat (4–7) | P1 | Text + pagini randate | Seturile PI diferă în text |
| S11 · Notiuni generale privind sistemele RT.pdf (21 p.) | Manual GUNT | standuri (1–2), semnale și moduri (5–10, 12), PT2 (11–13), tangentă și filtrare (14–18), referat (20) | P0/P1 | Text + pagini randate | Figuri ale programului vechi, text rotit în capturi |

## Restul inventarului

- **ZIP** `Cap 4.1.Sisteme neconventionale de conducere a proceselor metalurgice1.zip`. Cele 11 intrări sunt identice octet cu octet cu PDF-urile existente, conform SHA-256. Arhiva a fost citită direct, fără extragere în vault.
- **63 Markdown de studiu**. Trei note de pornire, patru capitole, 30 fișe de concepte, șapte note de laborator, patru recapitulări, două șabloane, 12 note de sursă și nota `START AICI.md`. Inventar nominal în [NOTE_INDEX.md](NOTE_INDEX.md). Notele de recapitulare conțin întrebări propuse și exemple de studiu.
- **Harta vizuală.canvas**. JSON citit, 16 noduri, 19 legături, toate fișierele legate există. Hartă de navigare, fără prioritate independentă de suporturi.
- **Imagini, scheme și grafice**. Integrate în PDF-uri. Am extras textul celor 177 de pagini și am consultat planșele randate pentru toate paginile, inclusiv răspunsurile experimentale GUNT, diagramele bloc, formulele C1–C3 și lanțul RN–SDF. Capturile cu axe mici susțin interpretarea calitativă. Nu am digitizat seriile de măsurători.
- **Word, PowerPoint, fișiere grafice independente și modele oficiale de examen**. Nu apar în inventarul directorului. Indicațiile explicite găsite se referă la referate și încercări de laborator (S05 p. 11, S06 p. 13, S07 p. 9, S08 p. 9, S09 p. 9, S10 p. 7, S11 p. 20).
- **Fișiere auxiliare**. `.obsidian`, `.copilot` și `copilot/skills` au fost inventariate după cale. Conținutul pluginurilor, preferințelor, cache-ului și ghidurilor de sintaxă a fost exclus din auditul didactic. Trimiterile bibliografice din PDF și anexele menționate în S04 nu au fost importate.

## Comparația cu notițele Obsidian

| Diferență | Ce arată originalul | Interpretare folosită |
|---|---|---|
| Presiune, masă și constanta gazului | S02 pp. 13–15 folosește M pentru masă și numește R universală | Fișa de presiune corectează dimensional. Scriem pV = mRₛT pentru masă, respectiv pV = nRT pentru moli. |
| Concentrație, PID și PI | S02 pp. 25–27 menționează textual PID, apoi folosește o structură PI în calcul | Învățăm separat recomandarea textuală și formula din exemplul de acordare. La pp. 27–28, figura arată debitul de diluant în bucla internă. |
| PID incremental și trapeze | La recitirea paginii S03 p. 3, atât (9), cât și (13) au plus la termenul cu eₙ₋₂. Fig. 1 de la p. 4 desenează ponderile fără a marca semnele complet. Relația (15) are semnul tipărit neuniform pentru eșantioanele trapezului. | Schema folosește +C₁, −C₂, +C₃ și K_R din (13); comanda se reconstruiește cu (11). Regula trapezului însumează eșantioanele adiacente la integrare. |
| Kp de instabilitate, RT 010 / RT 040 | S05 și S08 p. 6 tipăresc „Kp > -50” în contexte cu încercări și convenții care cer clarificare | Semnalăm ambiguitatea. Pragul nu este folosit la calcule sau simulări. |
| Actuator RT 020 | S06 p. 3, fig. 2, trasează Y spre supapa de reglare (8) și Z spre motorul pompei (2). Textul de la pp. 3–4 folosește neuniform «acționare» și Y în descrierea încercărilor. | Traseele din schema StudyLab urmează fig. 2. Pentru datele experimentale, păstrăm convenția descrisă la încercarea respectivă. p. 9 are o valoare incompletă din primul set PI. |
| RT 030 | S07 pp. 1–2 conține „debitului” și legenda RT 310, dar figura și pp. 3–9 indică RT 030 de presiune | Păstrăm RT 030. La p. 8 suportul spune că două puncte ar fi acceptabil, dar preferă controlul continuu în caz de dubiu. |
| Perturbarea la RT 040 | S08 pp. 8–9 combină convenții de ventilator și legenda din figură | Urmărim schimbarea lui Z și răspunsul, iar sensul fizic exact se leagă de configurația standului. |
| Set PI RT 060 | S10 pp. 5–6 dă 30 și 2 s în protocol, 25 și 5 în concluzii | Le consemnăm separat. |
| PT2 și „frecvență de rezonanță” | S11 p. 11 notează 1/T₂ cu ω₀ | Folosim denumirea frecvență naturală. Maximul curbei de amplitudine depinde și de amortizare. |
| Fuzzy și probabilitate | S04 pp. 16, 19 descrie apartenența și folosește uneori limbaj probabilistic | μ este grad de apartenență la un termen lingvistic. Fragmentul nu furnizează bazele complete și seriile de validare necesare reproducerii industriale. |

Validarea surselor este limitată la fișierele furnizate și la paginile lizibile. Modelul de studiu, exercițiile și punctajele elaborate de StudyLab sunt marcate pedagogic.

## Decizii de reprezentare a schemelor

| Sursă | Ce a fost aliniat în StudyLab |
|---|---|
| S01 pp. 8 și 18 | SAR folosește EC, RG, E, P, N, M; pe săgeți apar w, a, c, m, yₘ, y_z, y, r. Canalul z → N contribuie la ieșire în sumator. Pentru G_z păstrăm egalitatea din derivarea de la p. 18; ultima linie de relații are un semn „+” tipărit în locul egalității. |
| S11 pp. 11–12, fig. 2.6 | Bucla virtuală GUNT este distinctă de SAR din S01. Are W, E, Y, Z, X și blocurile G_R(s), G_S(s). Modelul StudyLab aplică Z cu semn la intrarea în proces; documentul exprimă Y și Z în procente. |
| S02 pp. 21–22, fig. 2.11–2.13 | TRC trimite referința către FRC. Se întorc Tₑ în bucla externă și Fₐ în bucla internă. Am păstrat Fₚ, Tₚ ca intrare a produsului și am lăsat compensarea de raport la fig. 2.12. |
| S03 pp. 1, 3–4, 17–18 | Diagrame distincte pentru ierarhie, SC și DDC. Pe SC calculatorul trimite referințe regulatoarelor Cᵢ. În DDC figurăm explicit u și y. În schema incrementală, semnele ponderilor provin din (13). |
| S04 pp. 3–5, 12–13, 17–18, 20, 22–23 | Traseul fizic păstrează denumirile instalației. RSD și RS au schema lor. Regulatorul fuzzy generic urmează w, y → x → u → u*, în timp ce aplicația RN–SDF folosește q, v, T, RT și calculează q_c și v_c. Temperatura T din distribuitor este o intrare diferită de măsurările din peretele cristalizorului. |
| S05–S10 pp. 2–3 | Schemele de stand redau traseele funcționale, numerele componentei sau notația de pe diagramă. RT 040 păstrează X1, X2 și X3, iar RT 060 nu primește o ramură Z în reconstrucție, deoarece fig. 2 arată numai Y și X. |
