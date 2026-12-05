# Progres StudyLab · 5 decembrie 2026

## Auditul materiei

- Disciplina confirmată din copertă este **Automatizări industriale**. Am inventariat patru suporturi de curs, șase lucrări de laborator și manualul GUNT RT. Cele 177 de pagini au fost extrase și randate. Schemele, formulele și graficele au fost consultate vizual.
- Arhiva conține 11 duplicate exacte. Au fost inventariate 63 de notițe de studiu, iar sintezele și neconcordanțele au fost comparate cu PDF-urile. Canvas-ul are 16 noduri și 19 legături interne valide. Detalii în [inventarul surselor](SOURCE_INDEX.md) și [inventarul notițelor](NOTE_INDEX.md).
- S04 pp. 2, 6 și 15 sunt goale; S06 p. 14 și S08 p. 10 conțin doar numerotare. S06 p. 8 are un grafic care a fost verificat vizual. Limitele citirii graficelor, anexele absente și ambiguitățile sunt documentate în inventar.
- Am comparat amprentele SHA-256 pentru toate cele **113 fișiere originale** de la inventarul inițial. Toate coincid.

## Ce este disponibil

- [Ghidul de examen](EXAM_MASTER.md), [prioritățile](EXAM_PRIORITIES.md), [harta materiei](CURRICULUM.md), [dependențele](CONCEPT_MAP.json) și [planul](PLAN.md).
- 20 de lecții în română, 14 cu prioritate P0, diagnostic de 10 întrebări și 102 întrebări cu nivel, răspuns, explicație și sursă.
- 10 calculatoare, mod invers, 9 subiecte practice cu câte 4 seturi de date, flashcards și progres pe baza exercițiilor.
- Patru simulatoare numerice cu parametri, formule, ipoteze, mod ghidat și provocări. Șase fișe de stand, 17 scheme interactive, completare și reconstituire.
- Trei simulări de examen, examen oral, remediere din greșeli și fișe de 15/30/60 de minute. Aplicația rulează local fără servicii externe.

## Verificarea matematică și a datelor

`npm.cmd test` a trecut **27/27** teste. Verificările acoperă 63,2% la PT1, câștigul P, urmărirea integratorului cu P, rejecția la PI, saturația la parametrii extremi, stabilitatea numerică a simulării la două perioade, bilanțul de nivel, cazurile PT2, centroidul fuzzy, parametri invalizi, cele 10 exemple de calculator și 36 de seturi de date pentru probleme. Sunt testate și punctajul, echivalențele, selecția examenelor, dependențele și programarea flashcardurilor.

## Verificarea în browser

`npm.cmd run test:browser` a trecut pe serverul de dezvoltare și pe build-ul servit de Vite preview. Verificarea a acoperit navigarea pe 13 module, diagnosticul cu remediere, mini-testul, calculatoarele, graficele și resetarea, schema de examen, indicii, salvarea și restaurarea progresului, flashcards, quiz, examen oral, punctaj, cronometru și lista de greșeli. Browserul a exportat o fișă PDF, iar paginile au fost randate și inspectate. Panoul și laboratorul au fost verificate pe desktop, iar navigarea a fost verificată și la lățimea de 390 px. **Zero erori în consolă și zero cereri externe** în test.

## Compilare și pornire pe Windows

- `npm.cmd run build` a trecut compilarea TypeScript și generarea de producție.
- `START.bat` a fost rulat cu serverul oprit. A instalat dependențele, a înregistrat fișierul lock și a pornit Vite cu deschiderea browserului. A doua rulare a detectat instanța existentă fără reinstalare.
- Adresa **http://127.0.0.1:4173/** a răspuns HTTP 200 după verificări. Serverul pornit prin `START.bat` este disponibil.

## Limite cunoscute

Formatul, ora și subiectele examenului nu sunt confirmate în materiale. Panoul poate folosi ora introdusă manual și pornește de la începutul zilei de 7 decembrie în lipsa ei. Prioritățile, examenele și experimentele sunt pedagogice. Reproducerea exactă a curbelor GUNT sau a bazelor fuzzy industriale ar cere date brute și reguli complete. Gamificarea și integrarea DeepSeek sunt îmbunătățiri opționale. Pentru studiu poți începe imediat cu ghidul și diagnosticul.

## Distribuire portabilă

`StudyLab-portabil.zip` conține aplicația, ghidul și documentele de studiu în HTML. Am dezarhivat copia și am verificat deschiderea aplicației și a ghidului în Chrome și Edge offline, diagnosticul, salvarea și restaurarea progresului și funcționarea unui simulator. Profilul destinatarului pornește cu progresul gol.

## Pregătire GitHub Pages

Proiectul este în repository-ul GitHub `SortDevThis/StudyLab-Tota-Tirian`, pe ramura `main`. Workflow-ul publică numai rezultatul static generat, iar arhiva portabilă și fișierele temporare sunt ignorate de Git.

## Publicarea verificată

Prima rulare a construit aplicația și a primit 404 la publicare, deoarece Pages era dezactivat. Am setat GitHub Actions ca sursă și am relansat rularea. Încercarea a doua a trecut. Am deschis panoul StudyLab și ghidul pe adresele publicate. [Aplicația publicată](https://sortdevthis.github.io/StudyLab-Tota-Tirian/) · [Rularea GitHub Actions](https://github.com/SortDevThis/StudyLab-Tota-Tirian/actions/runs/47527040197/attempts/2)

## Notație matematică

Lecțiile, calculele, problemele, laboratoarele și fișele de recapitulare afișează ecuațiile în MathML. Formulele lungi au spațiu propriu, iar notația scurtă se integrează în text. Am verificat exemplele și substituțiile cu KaTeX, compilarea, aplicația în browser și exporturile pentru arhiva offline și GitHub Pages. Testele au trecut 30/30.

## Revizuirea schemelor după curs și laboratoare

Cele 17 scheme arată notațiile din sursă cu denumiri sub simboluri și explicații cu pagini și figuri. Am separat SAR din S01 de simulatorul GUNT din S11, SC de DDC, regulatorul fuzzy generic de aplicația RN–SDF și identificarea neuronală de blocurile de corecție. Am armonizat lecția SAR, quizul, simulatorul și ghidul. Inventarul explică și traseele Y/Z la RT 020, cele trei canale ale RT 040 și interpretarea semnelor la PID incremental. Verificarea SHA-256 arată că toate cele 113 fișiere originale sunt neschimbate.

Compilarea și testele au trecut 34/34. Verificarea în browser acoperă cele 17 scheme, ascunderea și examinarea blocurilor, simulatoarele, formatul mobil și modulele de evaluare.
