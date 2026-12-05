export interface Point { t: number; y: number; }
export function pt1(t: number, gain: number, timeConstant: number, step: number, initial = 0) {
  if (![t,gain,timeConstant,step,initial].every(Number.isFinite) || t < 0 || timeConstant <= 0) throw new RangeError("Parametri PT1 invalizi");
  return initial + gain * step * -Math.expm1(-t / timeConstant);
}

export type Plant = "PT1" | "I";
export interface LoopSettings {
  plant: Plant;
  regulator: "P" | "PI" | "PID";
  gain: number;
  tau: number;
  kp: number;
  ti: number;
  td: number;
  reference: number;
  disturbance: number;
  disturbanceAt: number;
  initial: number;
  limit: number;
  dt: number;
  duration: number;
}
export interface Sample extends Point { r: number; u: number; d: number; }
export const defaults: LoopSettings = {
  plant:"PT1", regulator:"P", gain:1, tau:3, kp:1.6, ti:4, td:0.4,
  reference:1, disturbance:0, disturbanceAt:15, initial:0, limit:3, dt:0.02, duration:45,
};

export function closedLoop(config: LoopSettings): Sample[] {
  const { plant, regulator, gain, tau, kp, ti, td, reference, disturbance, disturbanceAt, initial, limit, dt, duration } = config;
  const inputs = [gain,tau,kp,ti,td,reference,disturbance,disturbanceAt,initial,limit,dt,duration];
  if (!inputs.every(Number.isFinite) || !["PT1","I"].includes(plant) || !["P","PI","PID"].includes(regulator) ||
    tau <= 0 || gain < 0 || kp < 0 || ti <= 0 || td < 0 || limit <= 0 || dt <= 0 ||
    duration <= 0 || duration/dt > 20000 || disturbanceAt < 0) throw new RangeError("Parametri de simulare invalizi");
  let y=initial, previous=initial, integral=0, derivative=0;
  const integrate = regulator !== "P";
  const differentiate = regulator === "PID" && td > 0;
  const a = -Math.expm1(-dt/tau);
  const ad = differentiate ? -Math.expm1(-dt/(td/8)) : 0;
  const result: Sample[] = [];
  for (let index=0, count=Math.round(duration/dt); index<=count; index++) {
    const t = index*dt;
    const d = t+1e-10 >= disturbanceAt ? disturbance : 0;
    const error = reference-y;
    derivative += ad*((y-previous)/dt-derivative);
    const deltaI = integrate ? kp*error*dt/ti : 0;
    const base = kp*(error-(differentiate ? td*derivative : 0));
    const requested = base+integral+deltaI;
    if ((requested <= limit && requested >= -limit) || (requested > limit && deltaI < 0) || (requested < -limit && deltaI > 0)) {
      integral += deltaI;
    }
    const u = Math.max(-limit,Math.min(limit,base+integral));
    result.push({t,y,r:reference,u,d});
    previous = y;
    y += plant === "I" ? dt*gain*(u+d) : a*(gain*(u+d)-y);
    if (!Number.isFinite(y)) throw new RangeError("Rezultatul depășește domeniul numeric");
  }
  return result;
}

export function twoLags(t: number, t1: number, t2: number) {
  if (![t,t1,t2].every(Number.isFinite) || t<0 || t1<=0 || t2<=0) throw new RangeError("Constante de timp invalide");
  if (Math.abs(t1-t2) < 1e-6 * Math.max(t1,t2)) {
    const x=t/((t1+t2)/2);
    return 1-(1+x)*Math.exp(-x);
  }
  return 1-(t1*Math.exp(-t/t1)-t2*Math.exp(-t/t2))/(t1-t2);
}

export interface TankSettings { area: number; inlet: number; outlet: number; initial: number; slope: number; duration: number; }
export function tankSeries(config: TankSettings, samples = 240): Point[] {
  const { area, inlet, outlet, initial, slope, duration } = config;
  if (![area,inlet,outlet,initial,slope,duration].every(Number.isFinite) || area<=0 || inlet<0 || outlet<0 || initial<0 || slope<0 || duration<=0 ||
    !Number.isInteger(samples) || samples<1 || samples>20000) throw new RangeError("Parametri de nivel invalizi");
  return Array.from({length:samples+1},(_,i) => {
    const t=duration*i/samples;
    const excess=inlet-outlet;
    const variation=slope===0 ? excess*t/area : (excess/slope)*-Math.expm1(-slope*t/area);
    // The outlet remains active until the first time at which the vessel is empty.
    return {t,y:Math.max(0,initial+variation)};
  });
}

export function fuzzyExample(temperature: number, risk: number) {
  if (![temperature,risk].every(value=>Number.isFinite(value)&&value>=0&&value<=1)) throw new RangeError("Intrările fuzzy trebuie să fie între 0 și 1");
  const rules = [Math.min(1-temperature,1-risk),Math.min(1-temperature,risk),Math.min(temperature,1-risk),Math.min(temperature,risk)];
  const low = rules[0];
  const high = Math.max(...rules.slice(1));
  let mass=0, moment=0;
  const aggregated = Array.from({length:501},(_,index) => {
    const x=index/500;
    const membership = Math.max(Math.min(low,1-x),Math.min(high,x));
    const weight = index===0 || index===500 ? 0.5 : 1;
    mass += weight*membership;
    moment += weight*x*membership;
    return { t:x,y:membership };
  });
  return { rules, low, high, aggregated, centroid: moment/mass };
}

