import { format } from "./Shared";
import type { Point } from "../simulations/models";

export interface Series { name: string; color: string; points: Point[]; dash?: boolean }
export const palette = { y:"#65e9c2", r:"#a8bbfe", u:"#f4c674", d:"#f8a6bb" };

export function Chart({series, xLabel, yLabel, height=245, marker}: {
  series: Series[]; xLabel: string; yLabel: string; height?: number; marker?: number;
}) {
  const width=630, left=57, right=22, top=28, bottom=43;
  const points=series.flatMap(line=>line.points);
  if (!points.length) return null;
  const xStart=Math.min(...points.map(point=>point.t));
  const xEnd=Math.max(...points.map(point=>point.t),xStart+1e-9);
  const maxY=Math.max(0,...points.map(point=>point.y));
  const minY=Math.min(0,...points.map(point=>point.y));
  const nominal=(maxY-minY||1)/4;
  const magnitude=10**Math.floor(Math.log10(nominal));
  const unitary=[1,2,2.5,5,10].find(candidate=>candidate>=nominal/magnitude)??10;
  const unit=unitary*magnitude;
  const yStart=Math.floor(minY/unit)*unit;
  const yEnd=Math.max(yStart+unit,Math.ceil(maxY/unit+1e-8)*unit);
  const yTicks=Array.from({length:Math.round((yEnd-yStart)/unit)+1},(_,i)=>yStart+i*unit);
  const x=(t: number)=>left+(t-xStart)/(xEnd-xStart)*(width-left-right);
  const y=(point: number)=>top+(yEnd-point)/(yEnd-yStart)*(height-top-bottom);
  const ticks=Array.from({length:6},(_,i)=>i/5);
  return <figure className="chart">
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={yLabel+" în funcție de "+xLabel+". Curbe: "+series.map(line=>line.name).join(", ")}>
      {yTicks.map((value,i)=><g key={i}><path d={`M${left} ${y(value)}H${width-right}`} className="chart-grid"/>
        <text x={left-7} y={y(value)+4} textAnchor="end">{format(Number(value.toPrecision(3)))}</text></g>)}
      {ticks.map(tick => {
        const point = xStart+tick*(xEnd-xStart);
        return <g key={tick}><path d={`M${x(point)} ${top}V${height-bottom}`} className="chart-grid"/>
          <text x={x(point)} y={height-bottom+16} textAnchor="middle">{format(Number(point.toPrecision(3)))}</text>
        </g>;
      })}
      <path d={`M${left} ${top}V${height-bottom}H${width-right}`} className="chart-axis"/>
      <text x={width-right} y={height-8} textAnchor="end" className="chart-label">{xLabel}</text>
      <text x={left} y={13} className="chart-label">{yLabel}</text>
      {marker!==undefined&&marker>=xStart&&marker<=xEnd&&<path d={`M${x(marker)} ${top}V${height-bottom}`} stroke="#f8a6bb" strokeWidth="1.5" strokeDasharray="3 5"/>}
      {series.map(line=><polyline key={line.name} points={line.points.map(point=>`${x(point.t).toFixed(2)},${y(point.y).toFixed(2)}`).join(" ")}
        fill="none" stroke={line.color} strokeWidth="2.25" vectorEffect="non-scaling-stroke" strokeDasharray={line.dash?"5 5":undefined}/>)}
    </svg>
    <figcaption>{series.map(line=><span key={line.name}><i style={{background:line.color}}/>{line.name}</span>)}</figcaption>
  </figure>;
}


