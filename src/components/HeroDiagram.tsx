export function HeroDiagram() {
  const damping = .65;
  const frequency = Math.sqrt(1-damping*damping);
  const curve = Array.from({length:121},(_,i) => {
    const t=i*.085;
    const value=1-Math.exp(-damping*t)*(Math.cos(frequency*t)+(damping/frequency)*Math.sin(frequency*t));
    return (68+i*2.3).toFixed(2)+" "+(205-47*value).toFixed(2);
  }).join(" L");
  return <svg className="hero-art" viewBox="0 0 420 252" role="img" aria-label="Schemă de reglare cu semnal de reacție și răspuns la treaptă">
    <defs>
      <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#68e7d2" strokeOpacity=".12"/></pattern>
      <linearGradient id="fadegrid"><stop stopColor="#0d282c" stopOpacity="0"/><stop offset="1" stopColor="#0d282c" stopOpacity=".88"/></linearGradient>
      <linearGradient id="area" x2="0" y2="1"><stop stopColor="#53e6c6" stopOpacity=".25"/><stop offset="1" stopColor="#53e6c6" stopOpacity="0"/></linearGradient>
      <marker id="hero-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="m1 1 6 3-6 3" fill="none" stroke="#7cf6d8"/></marker>
    </defs>
    <rect width="420" height="252" fill="url(#fadegrid)"/>
    <rect x="15" y="12" width="394" height="220" rx="18" fill="url(#grid)"/>
    <g fill="#102c31" stroke="#6de5cc" strokeOpacity=".7" strokeWidth="1.35">
      <circle cx="76" cy="75" r="17"/>
      <rect x="115" y="55" width="99" height="40" rx="8"/>
      <rect x="249" y="55" width="89" height="40" rx="8"/>
    </g>
    <g fill="none" stroke="#7cf6d8" strokeWidth="1.5" markerEnd="url(#hero-arrow)">
      <path d="M31 75H57"/><path d="M94 75h19"/><path d="M214 75h33"/><path d="M338 75h40"/><path d="M357 75v42H76V94"/>
    </g>
    <g fill="#c6fff0" fontSize="12" textAnchor="middle" fontFamily="system-ui"><text x="76" y="79">Σ</text><text x="164" y="79">Regulator</text><text x="294" y="79">Proces</text></g>
    <path d="M68 212v-70m0 70h286" fill="none" stroke="#6eb8af" strokeOpacity=".5"/>
    <path d="M68 158h275" stroke="#7cd3b9" opacity=".55" strokeDasharray="5 6" fill="none"/>
    <path d={"M"+curve+" V212 H68Z"} fill="url(#area)"/>
    <path d={"M"+curve} fill="none" stroke="#61f7cc" strokeWidth="2.8"/>
    <text x="68" y="143" fontFamily="system-ui" fontSize="11" fill="#b9d1c9">PT2 · treaptă unitară</text>
    <text x="347" y="228" fontFamily="monospace" fontSize="11" fill="#b9d1c9">t</text>
    <text x="50" y="166" fontFamily="monospace" fontSize="11" fill="#b9d1c9">y</text>
  </svg>;
}

