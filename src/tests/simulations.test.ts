import { describe, expect, it } from "vitest";
import { closedLoop, defaults, fuzzyExample, pt1, tankSeries, twoLags } from "../simulations/models";
import { formulas } from "../data/formulas";
import { problems } from "../data/problems";

describe("PT1 și răspuns închis", () => {
  it("reproduce valoarea 63,2% din S01 p. 16, cu offset de echilibru", () => {
    expect(pt1(4,2,4,3,7)).toBeCloseTo(7+6*(1-Math.exp(-1)),12);
    expect(pt1(0,2,4,3,7)).toBe(7);
  });
  it("tratează treapta nulă și variația negativă", () => {
    expect(pt1(20,2,2,0,3)).toBe(3);
    expect(pt1(200,2,2,-3,7)).toBeCloseTo(1,12);
  });
  it("rămâne precis la intervale foarte mici și foarte mari", () => {
    expect(pt1(1e-12,1,1,1)).toBeGreaterThan(0);
    expect(pt1(1e10,1,1,1)).toBe(1);
  });
  it("respinge o constantă de timp nulă și intrări nefinite", () => {
    expect(()=>pt1(1,1,0,1)).toThrow(RangeError);
    expect(()=>pt1(1,Infinity,1,1)).toThrow(RangeError);
  });
  it("reproduce câștigul închis KpK/(1+KpK) pentru P", () => {
    const samples=closedLoop(defaults);
    expect(samples[0].y).toBe(0);
    expect(samples.at(-1)?.y).toBeCloseTo(1.6/2.6,8);
  });
  it("reproduce stabilizarea cu P a integratorului din S02 p. 11", () => {
    const samples=closedLoop({...defaults,plant:"I",kp:2,gain:.25});
    expect(samples.at(-1)?.y).toBeCloseTo(1,7);
    expect(samples[50].y).toBeCloseTo(1-Math.exp(-.5),2);
  });
  it("respinge perturbația constantă cu PI stabil", () => {
    const samples=closedLoop({...defaults,regulator:"PI",disturbance:-.3});
    expect(samples.find(p=>p.t===14.98)?.d).toBe(0);
    expect(samples.find(p=>p.t===15)?.d).toBe(-.3);
    expect(Math.abs(samples.at(-1)!.y-1)).toBeLessThan(.001);
  });
  it("menține limitele comenzii și valorile finite la extremele interfeței", () => {
    const samples=closedLoop({...defaults,regulator:"PID",gain:3,tau:.5,kp:8,ti:.2,td:2,reference:2,initial:-1,limit:.25,disturbance:-1});
    expect(samples.every(p=>Number.isFinite(p.y)&&Math.abs(p.u)<=.25)).toBe(true);
    expect(samples.at(-1)!.y).toBeLessThan(2);
  });
  it("se apropie de același regim pentru două eșantionări", () => {
    const values=[.02,.01].map(dt=>closedLoop({...defaults,regulator:"PI",disturbance:.2,dt}).at(-1)!.y);
    expect(values[0]).toBeCloseTo(values[1],3);
  });
  it("respinge pasul nul, durata excesivă sau parametrii PID nevalizi", () => {
    for(const config of [{dt:0},{duration:1e6},{ti:0},{gain:NaN},{limit:-1}]) expect(()=>closedLoop({...defaults,...config})).toThrow(RangeError);
  });
});

describe("Rezervor și două PT1 în serie", () => {
  const tank={area:2,inlet:.012,outlet:.008,initial:.5,slope:0,duration:30};
  it("aplică bilanțul de nivel din S02 pp. 8–10", () => {
    expect(tankSeries(tank).at(-1)!.y).toBeCloseTo(.56,12);
  });
  it("confirmă constanta de timp locală S/kL", () => {
    expect(tankSeries({...tank,slope:.2,duration:10}).at(-1)!.y).toBeCloseTo(.5+.02*(1-Math.exp(-1)),12);
  });
  it("acoperă echilibrul și golirea", () => {
    expect(tankSeries({...tank,inlet:tank.outlet}).every(p=>p.y===.5)).toBe(true);
    expect(tankSeries({...tank,outlet:1}).at(-1)!.y).toBe(0);
    expect(()=>tankSeries({...tank,area:0})).toThrow(RangeError);
  });
  it("calculează cazul polilor repetați și cazul aproape repetat", () => {
    expect(twoLags(2,2,2)).toBeCloseTo(1-2/Math.E,12);
    expect(twoLags(2,2,2+1e-10)).toBeCloseTo(1-2/Math.E,8);
  });
  it("pornește din zero și converge la câștigul unitar", () => {
    expect(twoLags(0,.25,10)).toBeCloseTo(0,12);
    expect(twoLags(1000,.25,10)).toBeCloseTo(1,12);
    expect(()=>twoLags(-1,1,1)).toThrow(RangeError);
  });
});

describe("Fuzzy și calcule didactice", () => {
  it("pentru apartenențe extreme, centrele de masă triunghiulare sunt 1/3 și 2/3", () => {
    expect(fuzzyExample(0,0).centroid).toBeCloseTo(1/3,5);
    expect(fuzzyExample(1,1).centroid).toBeCloseTo(2/3,5);
    expect(fuzzyExample(.5,.5).centroid).toBeCloseTo(.5,12);
  });
  it("aplică minimul la premise și respinge intrările din afara domeniului", () => {
    expect(fuzzyExample(.2,.8).rules[1]).toBe(.8);
    expect(()=>fuzzyExample(-.01,.8)).toThrow(RangeError);
  });
  it("verifică exemplele calculatorului", () => {
    const expected=[6/7,6*(1-Math.exp(-1)),.56,861,36,20,3.9,1.08,115,5];
    formulas.forEach((formula,i)=>expect(formula.calculate(formula.parameters.map(p=>p.value)).value).toBeCloseTo(expected[i],10));
  });
  it("verifică independent cele 36 variante de probleme", () => {
    const expected: Record<string,number[]> = {
      debit:[24,36,24,60], masurare:[5,4.5,3.5,4], nivel:[.56,.528,.595,.4],
      presiune:[861,-677.32,889.7,-416.15], concentratie:[20,130/6,30,24],
      sar:[6/7,.9,1,3/3.4], digital:[3.9,.8875,.5504,.736], rnsdf:[1.08,.828,1.2,1.188],
      pt1:[3.792723,2.33061,.791232,1.556396],
    };
    problems.forEach(problem=>{
      const formula=formulas.find(item=>item.id===problem.formula)!;
      problem.variants.forEach((numbers,i)=>expect(formula.calculate([...numbers]).value).toBeCloseTo(expected[problem.id][i],4));
    });
  });
});

