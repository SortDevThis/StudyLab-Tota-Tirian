import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { chromium, expect } from "@playwright/test";

mkdirSync(new URL("../.audit/",import.meta.url),{recursive:true});
const local = process.env.STUDYLAB_URL ?? "http://127.0.0.1:4173";
const executablePath = process.env.STUDYLAB_BROWSER || [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find(existsSync);
const bank = Object.fromEntries(["C1","C2","C3","C4"].flatMap(chapter =>
  JSON.parse(readFileSync(new URL("../src/data/questions-"+chapter+".json",import.meta.url),"utf8")).map(q=>[q.id,q])));
const browser = await chromium.launch({executablePath,headless:true});
const context = await browser.newContext({viewport:{width:1440,height:1000}});
const errors = [], external = [];
await context.route("**/*",route=>{
  if(new URL(route.request().url()).origin===new URL(local).origin) return route.continue();
  external.push(route.request().url());
  return route.abort();
});
const page = await context.newPage();
page.on("pageerror",error=>errors.push(String(error)));
page.on("console",message=>{if(message.type()==="error")errors.push(message.text());});
const heading = title => expect(page.getByRole("heading",{name:title,exact:true})).toBeVisible();
const button = (name,exact=true) => page.getByRole("button",{name,exact});
const nav = name => page.getByRole("navigation").getByRole("link",{name,exact:true}).click();
const snapshot = () => page.evaluate(()=>JSON.parse(localStorage.getItem("studylab-progress-v1")??"null"));
const examRun = () => page.evaluate(()=>JSON.parse(localStorage.getItem("studylab-exam-v1")??"null"));

try {
  await page.goto(local);
  await heading("Panou de studiu");
  await expect(page.getByText("Ora neconfirmată",{exact:true})).toBeVisible();
  await page.getByText("Ora neconfirmată",{exact:true}).click();
  await page.getByLabel("Ora la București").fill("09:00");
  await expect.poll(async()=> (await snapshot()).examTime).toBe(Date.parse("2026-12-07T09:00:00+02:00"));
  await button("Șterge ora").click();
  await page.getByText("Ora neconfirmată",{exact:true}).click();
  await page.screenshot({path:".audit/dashboard.png",fullPage:true});
  assert.equal((await context.request.get(local+"/EXAM_MASTER.md")).ok(),true);
  console.log("Panou, ora și ghidul local");

  await button("Începe pregătirea intensivă",false).click();
  await heading("Test de diagnostic");
  await button("Începe testul").click();
  const diagnostic=["sar-01","transfer-02","pt1-02","pid-01","nivel-02","termic-03","ierarhie-03","digital-01","turnare-02","rnsdf-03"];
  for(let i=0;i<diagnostic.length;i++){
    const q=bank[diagnostic[i]];
    await heading(q.prompt);
    // One deliberately wrong answer exercises the remediation path.
    const response=i===0?q.info.split("~")[0]:q.answer;
    if(q.kind==="mc")await button(response).click();
    else await page.getByLabel("Răspunsul tău").fill(response);
    await button("Verifică răspunsul").click();
    await button(i===diagnostic.length-1?"Încheie sesiunea":"Următoarea întrebare",false).click();
  }
  await expect(page.getByText("Sesiune încheiată · 9/10")).toBeVisible();
  assert.equal((await snapshot()).diagnostic,"done");
  await button("Învață · Sistemul cu reacție negativă").click();
  await heading("Academia");
  await expect(page.getByRole("heading",{name:"Sistemul cu reacție negativă",exact:true})).toBeVisible();
  await expect(page.locator(".lesson .math-display mfrac").first()).toBeVisible();
  await expect(page.locator(".lesson .math-display msub").first()).toBeVisible();
  await button("Nu am înțeles").click();
  await button("Mai dă-mi un exemplu").click();
  await expect(page.getByText("Aplică singur",{exact:true})).toBeVisible();
  await button("Verifică dacă am înțeles").click();
  await heading("Exercițiu și mini-test");
  console.log("Diagnostic 9/10, recomandare cu prerechizite, lecție și mini-test");

  await nav("Formule");
  await heading("Formule și calculatoare");
  await expect(page.locator(".calculator math mfrac").first()).toBeVisible();
  await expect(page.getByText("Rezultat · 0,8571 ieșire/intrare",{exact:true})).toBeVisible();
  await button("Calculez eu").click();
  await page.getByLabel("Rezultatul tău (ieșire/intrare)").fill("0,8571");
  await button("Verifică").click();
  await expect(page.getByText("Corect · 0,8571 ieșire/intrare",{exact:true})).toBeVisible();
  await button("Gaz ideal · variația instantanee a presiunii").click();
  await expect(page.getByText("Rezultat · 861 Pa/s",{exact:true})).toBeVisible();
  await page.getByLabel("V · Volum (m³)").fill("0");
  await expect(page.getByText("Valorile ies din domeniul formulei.",{exact:false})).toBeVisible();
  await button("Resetează").click();
  await expect(page.getByText("Rezultat · 861 Pa/s",{exact:true})).toBeVisible();
  console.log("Calculatoare, mod invers, parametri invalizi și resetare");

  await nav("Laboratoare");
  await heading("Laboratoare virtuale");
  await expect(page.getByText("X=0,6154",{exact:false}).first()).toBeVisible();
  await expect(page.getByRole("heading",{name:"Bucla simulatorului GUNT"})).toBeVisible();
  await page.getByRole("combobox",{name:"Regulator",exact:true}).selectOption("PI");
  await expect(page.getByLabel("Ti",{exact:true})).toBeVisible();
  await button("Laborator ghidat").click();
  await button("Pasul următor").click();
  await button("Pasul următor").click();
  await button("Aplică valorile").click();
  await button("Provocare practică").click();
  await button("Evaluează configurația").click();
  await expect(page.getByText("Obiectivul este atins.",{exact:false})).toBeVisible();
  await page.screenshot({path:".audit/laborator.png",fullPage:true});
  await button("Resetează experimentul").click();
  await expect(page.getByRole("combobox",{name:"Regulator",exact:true})).toHaveValue("P");
  for(const name of ["Rezervor · I sau PT1","Identificare · PT1 și ordinul doi","Fuzificare și reguli","RT 060 · Poziție"]){
    await button(name).click();
    await heading(name);
    await expect(page.locator("figure.chart svg").first()).toBeVisible();
  }
  await expect(page.getByRole("combobox",{name:"Plantă",exact:true})).toHaveValue("I");
  console.log("Patru simulatoare, mod ghidat, provocare și legătură cu standul RT 060");

  await nav("Scheme interactive");
  await heading("Scheme interactive");
  await expect(page.locator(".exhibit").getByRole("button",{name:"RG (regulator)",exact:true})).toBeVisible();
  await expect(page.locator(".exhibit").getByText("(regulator)",{exact:true})).toBeVisible();
  await button("Ascunde etichetele").click();
  await expect(page.getByRole("button",{name:"Bloc 7",exact:true})).toBeVisible();
  await expect(page.locator(".exhibit").getByRole("button",{name:"RG (regulator)",exact:true})).toHaveCount(0);
  await button("Arată etichetele").click();
  await page.locator(".exhibit").getByRole("button",{name:"M (element de măsurare)",exact:true}).click();
  await expect(page.getByText("element de măsurare · Măsoară ieșirea",{exact:false})).toBeVisible();
  await button("Mod examen").click();
  await page.locator(".panel").filter({has:page.getByRole("heading",{name:"Exersează schema"})}).getByRole("button",{name:"Bloc 7",exact:true}).click();
  await button("Verifică schema").click();
  await expect(page.getByText("Corect",{exact:true})).toBeVisible();
  console.log("Scheme interactive, etichete și evaluare");

  await nav("Probleme practice");
  await heading("Probleme practice");
  await button("Indiciul următor").click();
  await expect(page.getByText("1 · Conceptul")).toBeVisible();
  await expect(page.getByText("2 · Formula")).toHaveCount(0);
  await page.getByLabel("Rezultatul tău (L/min)").fill("24");
  await button("Verifică rezultatul").click();
  await expect(page.getByText("Rezolvare",{exact:true})).toBeVisible();
  await button("Altă variantă").click();
  await expect(page.getByText("Varianta 2/4",{exact:false})).toBeVisible();
  await button("Marchează pentru reluare").click();
  await nav("Greșelile mele");
  await expect(button("Reia problema · Reglarea debitului și de raport")).toBeVisible();
  await button("Recapitulează întrebările greșite").click();
  await heading("Recapitulare din greșeli");
  await heading(bank["sar-01"].prompt);
  console.log("Indiciu progresiv, problemă numerică, variante și remediere");

  await nav("Flashcards");
  await heading("Flashcards");
  await button("Întoarce cardul").click();
  await button("Nu știu").click();
  const reviews=(await snapshot()).reviews;
  assert.equal(Object.keys(reviews).length,1);
  assert.equal(Object.values(reviews)[0].rating,0);
  await page.reload();
  await heading("Flashcards");
  assert.deepEqual((await snapshot()).reviews,reviews);
  await nav("Quiz");
  await button("Pornește quizul",false).click();
  await expect(page.getByText("1/10",{exact:false}).first()).toBeVisible();
  console.log("Flashcards, quiz și progres restaurat după refresh");

  await nav("Simulator de examen");
  await heading("Simulator de examen");
  await expect(button("Pornește examenul")).toHaveCount(3);
  await button("Examen oral").click();
  await button("Compară cu răspunsul-model").click();
  await button("Am acoperit ideile").click();
  await button("Altă întrebare orală",false).click();
  await button("Închide examenul oral").click();
  await button("Pornește examenul").first().click();
  const initial=await examRun();
  assert.equal(initial.ids.length,8);
  for(let i=0;i<initial.ids.length;i++){
    const q=bank[initial.ids[i]];
    if(q.kind==="mc"||q.kind==="tf") await button(q.answer).click();
    else if(q.kind==="short")await page.getByLabel("Răspunsul tău").fill("formulare de autoevaluat");
    else if(q.kind==="num")await page.getByLabel("Răspunsul tău").fill(q.answer);
    else for(const value of q.answer.split("~"))await button(value).click();
    if(i===0){
      const response=(await examRun()).responses[q.id];
      await page.reload();
      assert.equal((await examRun()).responses[q.id],response);
    }
    if(i<initial.ids.length-1) await button("Următoarea").click();
  }
  await button("Predă examenul").click();
  await button("Confirmă predarea").click();
  const pending=button("Formulare echivalentă");
  while(await pending.count()) await pending.first().click();
  await expect(page.getByText("8/8 puncte",{exact:true})).toBeVisible();
  await button("Salvează rezultatul").click();
  assert.equal((await snapshot()).results.at(-1).right,8);
  await button("Alege o variantă nouă").click();
  await page.clock.install({time:new Date()});
  await page.getByLabel("Durata în minute").first().fill("1");
  await button("Pornește examenul").first().click();
  await page.clock.fastForward(61_000);
  await heading("Barem · Fundamente");
  await expect(page.getByText("0/8 puncte",{exact:true})).toBeVisible();
  console.log("Examen, întrebări mixte, răspunsuri persistente, barem 8/8 și expirarea cronometrului");

  await nav("Ultimul moment");
  await heading("Recapitulare de ultim moment");
  await button("30 min").click();
  await expect(page.getByRole("button",{name:"Imprimă / salvează PDF"})).toBeVisible();
  await page.emulateMedia({media:"print"});
  await page.pdf({path:".audit/recapitulare.pdf",format:"A4"});
  await page.emulateMedia({media:"screen"});
  await nav("Plan intensiv");
  await heading("Plan intensiv");
  await button("25 min").click();
  await expect(page.getByText("5 min explicație",{exact:false})).toBeVisible();
  await page.setViewportSize({width:390,height:844});
  await page.goto(local);
  await heading("Panou de studiu");
  await button("Meniu").click();
  await nav("Laboratoare");
  await heading("Laboratoare virtuale");
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth),false);
  await page.goto(local);
  await page.screenshot({path:".audit/mobil.png",fullPage:true});
  console.log("Recapitulare PDF, plan, meniu mobil și layout fără overflow");
  assert.deepEqual(errors,[]);
  assert.deepEqual(external,[]);
  console.log("Zero erori în consolă. Zero cereri de rețea externe.");
} finally {
  await browser.close();
}

