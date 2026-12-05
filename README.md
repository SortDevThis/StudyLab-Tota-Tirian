# StudyLab · Tota–Tirian

Aplicație locală pentru examenul de **Automatizări industriale** din 7 decembrie 2026.

**Deschide [ghidul de examen](EXAM_MASTER.md) ca să începi imediat.** Pentru exerciții, pornește aplicația și alege „Începe pregătirea intensivă”. Poți face diagnosticul sau porni de la zero.

## Pornire pe Windows

1. Deschide `START.bat`. Este necesar Node.js 22.12 sau mai nou, cu npm. Prima instalare a dependențelor folosește internetul.
2. Aplicația se deschide la **http://127.0.0.1:4173/**. Păstrează fereastra serverului deschisă. Dacă browserul nu se deschide, folosește adresa din fereastră.
3. La pornirile următoare sunt folosite dependențele deja instalate. Lecțiile, graficele, quizurile și examenele funcționează offline. Progresul rămâne în profilul browserului pe această adresă.

Pornire manuală din PowerShell, în directorul proiectului:

```powershell
npm.cmd ci
npm.cmd run dev
```

Dacă dependențele sunt deja instalate, execută doar a doua comandă. Rulează `npm.cmd test` pentru testele matematice și `npm.cmd run build` pentru compilare. Cu serverul deschis și Chrome sau Edge instalat, `npm.cmd run test:browser` verifică navigarea și exercițiile. Pentru a servi build-ul, oprește serverul de dezvoltare și rulează `npm.cmd run preview`.

## Ce poți folosi

- 20 de lecții cu prerechizite, exemple, exerciții și răspunsuri-model. Cele patru capitole corespund documentelor din [inventar](SOURCE_INDEX.md).
- 102 întrebări, 10 calculatoare cu mod invers, 9 șabloane de probleme cu câte 4 seturi de date, flashcards și diagnostic.
- Patru modele interactive și ghiduri pentru șase standuri. Modelele au ipotezele și unitățile afișate. Parametrii didactici permit să compari propriile rezultate cu bilanțurile și curbele.
- Scheme de reacție, cascadă, PID numeric, ierarhie, turnare continuă, fuzzy, RN–SDF și standuri GUNT. Exersează identificarea, ordinea și completarea blocurilor.
- Trei simulări cu cronometru configurabil, barem, corectare și recapitulare, plus examen oral.
- Fișe P0 de 15/30/60 de minute. Din pagina de recapitulare, „Imprimă / salvează PDF” deschide dialogul browserului.

La început numărătoarea folosește **00:00 în ziua examenului**, pentru că ora nu este cunoscută. O poți introduce din panou. Un concept este confirmat pe baza răspunsurilor la cel puțin două întrebări/exerciții distincte, de tipuri diferite, și a rezultatelor recente. Prioritățile și variantele de examen sunt pedagogice.

## Distribuire și actualizări

**Offline.** Rulează `npm.cmd run build` și apoi `./scripts/export-portable.ps1` în PowerShell 7. Destinatarul dezarhivează `StudyLab-portabil.zip` și deschide `StudyLab.html` în Chrome sau Edge. Arhiva include ghidul și planul în format HTML.

**Online, prin GitHub Pages.** Creează un repository gol pe GitHub și urcă proiectul pe ramura `main`. În repository, la **Settings → Pages**, selectează **GitHub Actions** ca sursă, apoi pornește manual workflow-ul **Publică StudyLab pe GitHub Pages** din fila **Actions**. Fluxul din `.github/workflows/pages.yml` rulează testele, compilează aplicația și o publică după fiecare push reușit pe `main`. După primul deploy, trimite linkul afișat la **Settings → Pages**. Colegul va vedea noile versiuni la aceeași adresă.

Progresul rămâne în profilul browserului pe adresa folosită. Dacă treci de la copia locală la GitHub Pages, pe adresa nouă începi o sesiune separată. Pentru acces doar pentru colegul tău, poți folosi arhiva sau un repository privat cu invitație și actualizări prin `git pull`.

## Documente și cod

- [Ghidul de examen](EXAM_MASTER.md), [prioritățile](EXAM_PRIORITIES.md), [planul](PLAN.md) și [harta materiei](CURRICULUM.md).
- [Inventarul surselor](SOURCE_INDEX.md), [inventarul notițelor](NOTE_INDEX.md) și [jurnalul de verificare](PROGRESS.md).
- Datele sunt în `src/data`. `CONCEPT_MAP.json` oferă aceleași prerechizite în format JSON. Modelele și evaluarea sunt în `src/simulations` și `src/engines`. Sursele afișate folosesc paginile fizice ale PDF-urilor.
- Profesorul DeepSeek și gamificarea rămân opționale. Funcțiile de studiu rulează fără cont, cheie API, backend sau servicii cloud.

