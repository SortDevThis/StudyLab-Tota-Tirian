import type { ReactNode } from "react";
import { sources } from "../data/sources";

export type IconName = "grid" | "book" | "flask" | "nodes" | "formula" | "target" | "cards" | "quiz" | "award" | "repeat" | "bolt" | "clock" | "arrow" | "menu" | "close" | "check" | "guide";
const paths: Record<IconName, ReactNode> = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  book: <><path d="M12 5c-3-2-6-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1Z"/><path d="M12 5v15"/></>,
  flask: <><path d="M9 3h6m-5 0v7l-6 9a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2l-6-9V3M7 15h10"/><path d="M11 18h.01m3-1h.01"/></>,
  nodes: <><rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5m-7 5v-5h14v5"/></>,
  formula: <path d="M19 3H5l8 9-8 9h14"/>,
  target: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
  cards: <><rect x="5" y="5" width="14" height="15" rx="2"/><path d="M8 2h12a2 2 0 0 1 2 2v12M9 10h6m-6 4h4"/></>,
  quiz: <><rect x="4" y="3" width="16" height="18" rx="2"/><path d="m8 8 1 1 2-2m2 1h3m-8 5h8m-8 4h5"/></>,
  award: <><path d="M7 3h10v6a5 5 0 0 1-10 0V3Zm0 2H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4m-5 3v6m-4 0h8"/></>,
  repeat: <><path d="M20 7H7a4 4 0 0 0-4 4m13-8 4 4-4 4M4 17h13a4 4 0 0 0 4-4m-13 8-4-4 4-4"/></>,
  bolt: <path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
  close: <path d="m6 6 12 12M6 18 18 6"/>,
  check: <path d="m4 12 5 5L20 6"/>,
  guide: <><path d="M5 3h9l5 5v13H5V3Zm9 0v6h5M8 13h8m-8 4h8"/></>,
};
export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export function Header({ title, children }: { title: string; children?: ReactNode }) {
  return <header className="page-heading"><h1>{title}</h1>{children && <div className="lead">{children}</div>}</header>;
}
export function Panel({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return <section className={("panel " + className).trim()}>{title && <h2>{title}</h2>}{children}</section>;
}
export function Priority({ value }: { value: string }) {
  return <span className={"pill priority-" + value.toLowerCase()}>{value}</span>;
}
export function Source({ value }: { value: string }) {
  return <details className="source"><summary>Sursa · {value}</summary><ul>
    {value.split(";").map(ref => {
      const current = ref.trim();
      const id = current.slice(0, 3);
      return <li key={current}>{sources[id] || id}, p. {current.slice(4)}</li>;
    })}
  </ul><a href="/SOURCE_INDEX.md" target="_blank" rel="noreferrer">Inventarul complet</a></details>;
}

export const nf = new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 4, useGrouping: false });
export const format = (value: number) => nf.format(value);

