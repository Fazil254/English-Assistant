import { useId } from "react";
const kinds = ["translation", "correction", "prompt", "search", "service", "activity"];

function EmptyMark({ kind }) {
  const id = `ea-empty-${kind}-${useId().replace(/:/g, "")}`;
  return <svg className={`ea-empty-art ea-empty-art--${kind}`} viewBox="0 0 96 72" aria-hidden="true">
    <defs><linearGradient id={`${id}-fill`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--surface-primary)"/><stop offset="1" stopColor="var(--accent-soft)"/></linearGradient><filter id={`${id}-shadow`} x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur in="SourceAlpha" stdDeviation="3"/><feOffset dy="3"/><feComponentTransfer><feFuncA type="linear" slope=".16"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <g filter={`url(#${id}-shadow)`} fill={`url(#${id}-fill)`} stroke="var(--glass-border)" strokeWidth="1.3">
      {kind === "translation" && <><rect x="8" y="14" width="46" height="34" rx="9"/><rect x="42" y="25" width="46" height="34" rx="9"/><path d="M21 26h20M55 37h20" fill="none" stroke="var(--accent)" strokeLinecap="round"/></>}
      {kind === "correction" && <><rect x="26" y="5" width="46" height="60" rx="8"/><path d="M35 23h28M35 34h19" fill="none" stroke="var(--text-muted)" strokeLinecap="round"/><circle cx="62" cy="52" r="9" fill="#e0f3ea"/><path d="m58 52 3 3 5-6" fill="none" stroke="#278568" strokeLinecap="round" strokeLinejoin="round"/></>}
      {kind === "prompt" && <><rect x="24" y="5" width="50" height="60" rx="8"/><path d="M34 21h30M34 31h24M34 41h29" fill="none" stroke="var(--accent)" strokeLinecap="round"/><circle cx="65" cy="53" r="3" fill="#a69af1"/></>}
      {kind === "search" && <><circle cx="44" cy="32" r="20"/><path d="m59 47 15 15" fill="none" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round"/><path d="M35 32h18" fill="none" stroke="var(--text-muted)" strokeLinecap="round"/></>}
      {kind === "service" && <><path d="M48 7 76 57H20Z"/><path d="M48 24v15m0 8v1" fill="none" stroke="var(--warning)" strokeWidth="3" strokeLinecap="round"/></>}
      {kind === "activity" && <><rect x="13" y="13" width="70" height="48" rx="10"/><path d="M24 48h10l7-16 9 22 8-14 6 8h9" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></>}
    </g>
  </svg>;
}

export default function ProductEmptyState({ kind = "search", title, description, action, decorative = false }) {
  const safeKind = kinds.includes(kind) ? kind : "search";
  return <div className="ea-empty-state" data-kind={safeKind}>
    {!decorative && <EmptyMark kind={safeKind} />}
    <div className="ea-empty-state__copy"><h3>{title}</h3>{description && <p>{description}</p>}{action && <div className="ea-empty-state__action">{action}</div>}</div>
  </div>;
}
