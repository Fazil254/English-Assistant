import { useId } from "react";

/** Static organic surface layers prepared for future motion; no animation runs here. */
export default function OrganicBackground({ variant = "ribbon", className = "", decorative = true }) {
  const id = `ea-organic-${useId().replace(/:/g, "")}`;
  return <svg className={`ea-organic-art ea-organic-art--${variant} ${className}`.trim()} viewBox="0 0 720 220" role={decorative ? undefined : "img"} aria-hidden={decorative || undefined} aria-label={decorative ? undefined : "Flowing translucent blue and silver organic curves"}>
    <defs>
      <linearGradient id={`${id}-liquid`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#bfe4ff" stopOpacity=".12"/><stop offset=".44" stopColor="var(--accent)" stopOpacity=".28"/><stop offset=".72" stopColor="#c8c2fa" stopOpacity=".2"/><stop offset="1" stopColor="#dbe8f4" stopOpacity=".12"/></linearGradient>
      <linearGradient id={`${id}-reflection`} x1="0" y1="0" x2="1" y2="0"><stop stopColor="white" stopOpacity=".05"/><stop offset=".48" stopColor="white" stopOpacity=".8"/><stop offset="1" stopColor="white" stopOpacity=".1"/></linearGradient>
      <filter id={`${id}-shadow`} x="-15%" y="-35%" width="130%" height="170%"><feGaussianBlur stdDeviation="8"/></filter>
    </defs>
    {variant === "ribbon" ? <g className="ea-organic-ribbon-layer">
      <path d="M-30 154C103 10 189 218 328 118S553 18 750 96" fill="none" stroke="var(--accent)" strokeOpacity=".12" strokeWidth="60" filter={`url(#${id}-shadow)`}/>
      <path d="M-24 144C105 3 190 205 329 107S551 6 748 85" fill="none" stroke={`url(#${id}-liquid)`} strokeWidth="48" strokeLinecap="round"/>
      <path d="M-20 128C106 0 190 190 331 93S550 -2 746 68" fill="none" stroke={`url(#${id}-reflection)`} strokeWidth="2" strokeLinecap="round"/>
      <path d="M-20 161C108 31 192 221 330 122S551 23 747 103" fill="none" stroke="white" strokeOpacity=".34" strokeWidth="1.5"/>
    </g> : <>
      <path d="M-18 183C92 137 91 65 201 71C280 76 289 160 374 163C462 166 482 62 569 46C627 35 671 54 741 14L741 232H-18Z" fill={`url(#${id}-liquid)`}/>
      <path d="M-12 181C94 133 93 66 201 71C283 76 290 158 374 161C464 164 482 62 569 46C628 35 675 55 741 15" fill="none" stroke={`url(#${id}-reflection)`} strokeWidth="2"/>
      <path d="M-10 190C90 148 98 82 204 86C282 90 298 174 378 176C468 179 491 77 573 62" fill="none" stroke="white" strokeOpacity=".25" strokeWidth="1"/>
    </>}
  </svg>;
}
