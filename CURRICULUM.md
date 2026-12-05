# Harta materiei

| Capitol | Lecție | Prioritate | Prerechizite | Sursă și pagini |
|---|---|---|---|---|
| C1 | Sistemul cu reacție negativă | P0 | — | S01 5–8, 17–18; S11 11–12 |
| C1 | Modele și funcții de transfer | P0 | Sistemul cu reacție negativă | S01 9–13, 17–18 |
| C1 | Semnale, integrator și PT1 | P0 | Modele și funcții de transfer | S01 10–16; S07 4; S11 11, 14–16 |
| C1 | Stabilitate și performanțe | P0 | Semnale, integrator și PT1 | S01 12–16; S02 4–6, 11–12; S11 11, 14–16 |
| C2 | Regulatoare P, PI și PID | P0 | Sistemul cu reacție negativă, Semnale, integrator și PT1 | S02 4–6, 11–12, 16, 19–20; S06 7–12 |
| C2 | Reglarea nivelului | P0 | Regulatoare P, PI și PID | S02 8–13; S05 2–10 |
| C2 | Reglarea debitului și de raport | P0 | Reglarea nivelului | S02 1–7; S06 2–13 |
| C2 | Reglarea presiunii | P0 | Reglarea nivelului | S02 13–16; S07 2–9 |
| C2 | Temperatură și cascadă | P0 | Semnale, integrator și PT1, Regulatoare P, PI și PID | S02 17–22; S08 2–9 |
| C2 | Concentrație, diluție și reacție | P1 | Reglarea debitului și de raport, Reglarea nivelului | S02 22–28 |
| C2 | Turație și poziție | P1 | Semnale, integrator și PT1, Regulatoare P, PI și PID | S02 28–35; S09 2–9; S10 2–7 |
| C2 | Traductoare și reglare în puncte | P1 | Sistemul cu reacție negativă | S02 7, 13, 16, 22; S05 9–10; S08 7–9; S11 5–12 |
| C3 | Ierarhie, SC și DDC | P0 | Sistemul cu reacție negativă, Regulatoare P, PI și PID | S03 1–2, 7–9, 17–18 |
| C3 | PID numeric și eșantionare | P0 | Regulatoare P, PI și PID | S03 2–7 |
| C3 | Identificare, validare și optimizare | P1 | Semnale, integrator și PT1, Ierarhie, SC și DDC | S03 7–9; S11 14–18 |
| C3 | Descentralizare și coordonarea optimizării | P2 | Identificare, validare și optimizare | S03 9–17 |
| C4 | Turnarea continuă și fisurarea | P0 | Sistemul cu reacție negativă | S04 1–5, 7–9 |
| C4 | Semnătura termică și rețelele neuronale | P1 | Turnarea continuă și fisurarea | S04 7–13 |
| C4 | Regulatorul fuzzy | P0 | Turnarea continuă și fisurarea | S04 16–20 |
| C4 | RN–SDF, referințe și PLC | P0 | Turnarea continuă și fisurarea, Regulatorul fuzzy, Ierarhie, SC și DDC | S04 13–25; S03 17–18 |

C1 oferă notația și modelele. C2 le leagă de bilanțuri și actuatoare. C3 introduce calculatorul și alegerea referințelor. C4 aplică aceste idei la turnarea continuă. Laboratoarele L1–L6 se leagă de nivel, debit, presiune, temperatură, turație și poziție. În [CONCEPT_MAP.json](CONCEPT_MAP.json), muchiile pornesc de la prerechizit către tema care îl folosește.

Pentru aprofundare, în C1 consultă și clasificarea semnalelor/sistemelor, reprezentările Bode și Nyquist și liniarizarea prin tangentă. În C2 consultă acordarea la perturbații, acționări C.C. serie sau cu excitație independentă, motor asincron și cuplaj electromagnetic. În C3 sunt detaliate filtrarea și cuantizarea, coordonarea prin multiplicatori/model/mixtă și cinci forme de integrare. În C4 consultă implementarea cu S7-300, Profibus și interfața SCADA. Detaliile și intervalele exacte sunt în [inventar](SOURCE_INDEX.md).
