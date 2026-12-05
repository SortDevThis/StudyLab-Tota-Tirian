export const recap = [
  { title:"SAR și semnale", concept:"sar", text:"e=w−Hy. G/(1+GH) cu reacție negativă. GUNT: W referință, X măsurare, E eroare, Y comandă, Z perturbație. Identifică locul unde intră z.", source:"S01 8, 17–18; S11 11–12" },
  { title:"PT1, I și stabilitate", concept:"pt1", text:"I → rampă. PT1 → platou, Δy=KΔu(1−e^(−t/T)). La T ai 63,2% din variație. Pentru LTI minimal continuu, Re(p)<0 asigură stabilitate asimptotică.", source:"S01 12–16" },
  { title:"Nivel și bilanțuri", concept:"nivel", text:"S·L̇=Fₐ−Fₑ. Evacuare constantă ⇒ I; dacă panta evacuării față de L e pozitivă, T=S/kL ⇒ PT1 local. Pentru gaz ideal pV=mRₛT.", source:"S02 8–16; S05 4–5" },
  { title:"P, PI, PID", concept:"pid", text:"P reacționează la eroarea prezentă. I acumulează abaterea. D răspunde la variație și se filtrează în implementările practice. PI poate anula abaterea constantă dacă bucla este stabilă și ținta realizabilă.", source:"S02 4–6, 11–12, 19–20; S03 4–5" },
  { title:"PID incremental", concept:"digital", text:"Δu=Kp(C₁eₙ−C₂eₙ₋₁+C₃eₙ₋₂), C₁=1+Td/h+h/Ti, C₂=1+2Td/h, C₃=Td/h. Adună Δu la uₙ₋₁. Semnul ultimei erori este plus.", source:"S03 2–4" },
  { title:"Turnare și RN–SDF", concept:"rnsdf", text:"RN=0: 225 reguli, q/v/T/RT. RN=1: 75 reguli, q/v/T. SDF corectează referințele: q_c=(1+Δq)q*, v_c=(1−Δv)v*. Folosește fracții la corecții.", source:"S04 13–23" },
  { title:"Cascade și raport", concept:"termic", text:"Bucla exterioară stabilește referința internă. Bucla mai rapidă corectează perturbările locale. Exemplu: temperatură–debit. În raport, F₂*=rF₁.", source:"S02 6–7, 12–13, 21–22" },
  { title:"Identificare de laborator", concept:"presiune", text:"Aplică treaptă manuală și menține celelalte intrări. Observă panta, platoul, întârzierea, apoi repetă cu perturbarea și compară regulatorul.", source:"S05 4–5; S07 4–7; S11 14–16" },
  { title:"Conducere cu calculator", concept:"ierarhie", text:"Identificare → model. Optimizare → țintă fezabilă. Reglare → comandă. SC trimite referințe. DDC calculează direct comenzi.", source:"S03 1–2, 7–9, 17–18" },
  { title:"Fuzificare și decizie", concept:"fuzzy", text:"Grade de apartenență → reguli activate → ieșire numerică. Explică rolurile RSD și RS înainte de a descrie cele două baze de reguli.", source:"S04 12–13, 17–20" },
  { title:"Ipoteze și formulări de examen", concept:"transfer", text:"Declară condiții inițiale nule la transfer, punctul de echilibru la liniarizare și unitățile la bilanț. Separă stabilitatea de eroarea staționară.", source:"S01 9–13, 17–18; S02 8–10" },
  { title:"Greșeli frecvente", concept:"debit", text:"Nu amesteca debitele masice cu cele volumice, X cu Y în GUNT sau secunde cu minute. În PT1 raportează 63,2% la variația finală. Spune ce perturbare ai aplicat.", source:"S01 16; S02 13–15; S11 11–12" },
];

