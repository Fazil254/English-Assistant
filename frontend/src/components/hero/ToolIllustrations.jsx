import { useId } from "react";

const copy = { en: "Good morning", ml: "\u0d38\u0d41\u0d2a\u0d4d\u0d30\u0d2d\u0d3e\u0d24\u0d02", ar: "\u0635\u0628\u0627\u062d \u0627\u0644\u062e\u064a\u0631" };

function SvgShell({ title, desc, className = "", children }) {
  const prefix = `ea-${title}-${useId().replace(/:/g, "")}`;
  const ids = { glass: `${prefix}-glass`, flow: `${prefix}-flow`, shadow: `${prefix}-shadow` };
  return <svg className={`ea-tool-art ${className}`} viewBox="0 0 600 390" role="img" aria-labelledby={`${prefix}-title ${prefix}-desc`}>
    <title id={`${prefix}-title`}>{title.replace("-art", "")}</title><desc id={`${prefix}-desc`}>{desc}</desc>
    <defs>
      <linearGradient id={ids.glass} x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--surface-primary)" stopOpacity=".96"/><stop offset="1" stopColor="var(--accent-soft)" stopOpacity=".8"/></linearGradient>
      <linearGradient id={ids.flow} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#c7e7ff" stopOpacity=".5"/><stop offset=".55" stopColor="var(--accent)" stopOpacity=".26"/><stop offset="1" stopColor="#b9b0fa" stopOpacity=".38"/></linearGradient>
      <filter id={ids.shadow} x="-25%" y="-30%" width="150%" height="170%"><feGaussianBlur in="SourceAlpha" stdDeviation="7"/><feOffset dy="7"/><feComponentTransfer><feFuncA type="linear" slope=".16"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    <g className="ea-illustration-ribbon"><path d="M-25 257C98 99 145 359 272 232S445 47 630 145" fill="none" stroke={`url(#${ids.flow})`} strokeWidth="48" strokeLinecap="round"/><path d="M-25 242C98 84 145 344 272 217S445 32 630 130" fill="none" stroke="white" strokeOpacity=".45" strokeWidth="1.5"/></g>
    {children(ids)}
  </svg>;
}

export function TranslatorIllustration() {
  return <SvgShell title="translator-art" desc="English, Malayalam, and Arabic speech cards connected by translation arrows.">{({glass,shadow})=><>
    <g className="ea-illustration-layer ea-illustration-layer--speech ea-illustration-layer--source" filter={`url(#${shadow})`}><rect x="36" y="52" width="240" height="112" rx="19" fill={`url(#${glass})`} stroke="var(--glass-border)"/><path d="M54 53h202" stroke="white" strokeOpacity=".8"/><text x="58" y="81" className="ea-tool-art__label">ENGLISH</text><text x="58" y="119" className="ea-tool-art__text">{copy.en}</text><path className="ea-illustration-arrow" d="M279 107h42m-10-9 10 9-10 9" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></g>
    <g className="ea-illustration-layer ea-illustration-layer--speech ea-illustration-layer--target" filter={`url(#${shadow})`}><rect x="324" y="76" width="239" height="106" rx="19" fill={`url(#${glass})`} stroke="var(--glass-border)"/><path d="M342 77h203" stroke="white" strokeOpacity=".8"/><text x="347" y="105" className="ea-tool-art__label">MALAYALAM</text><text x="347" y="148" className="ea-tool-art__text" lang="ml">{copy.ml}</text></g>
    <g className="ea-illustration-layer ea-illustration-layer--speech ea-illustration-layer--third" filter={`url(#${shadow})`}><rect x="146" y="231" width="263" height="96" rx="18" fill={`url(#${glass})`} stroke="var(--glass-border)"/><text x="168" y="261" className="ea-tool-art__label">ARABIC / RTL</text><text x="383" y="302" textAnchor="end" direction="rtl" unicodeBidi="plaintext" lang="ar" className="ea-tool-art__text">{copy.ar}</text></g>
  </>}</SvgShell>;
}

export function TextCheckerIllustration() {
  return <SvgShell title="checker-art" desc="Silver document layers show a grammatical correction from She go to work to She goes to work.">{({glass,shadow})=><g className="ea-illustration-layer ea-checker-document" filter={`url(#${shadow})`}><rect x="80" y="40" width="413" height="286" rx="23" fill={`url(#${glass})`} stroke="var(--glass-border)"/><path d="M100 41h372" stroke="white" strokeOpacity=".85" strokeWidth="2"/><text x="112" y="83" className="ea-tool-art__label">WRITING CHECK</text><text x="112" y="139" className="ea-tool-art__text">She go to work.</text><path d="M112 146h91" stroke="#ed858e" strokeWidth="2" strokeDasharray="3 4"/><rect className="ea-checker-highlight" x="105" y="175" width="359" height="100" rx="16" fill="var(--surface-primary)" fillOpacity=".7" stroke="var(--glass-border)"/><circle cx="134" cy="207" r="11" fill="#dff3e9"/><path className="ea-checker-check" d="m129 207 4 4 7-9" fill="none" stroke="#258767" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><text x="157" y="213" className="ea-tool-art__text">She goes to work.</text><text x="130" y="247" className="ea-tool-art__label">SUBJECT-VERB AGREEMENT</text></g>}</SvgShell>;
}

export function PromptEngineeringIllustration() {
  return <SvgShell title="prompt-art" desc="An idea card expands into a structured prompt with role, objective, requirements, and output sections.">{({glass,shadow})=><>
    <g className="ea-illustration-layer ea-prompt-idea" filter={`url(#${shadow})`}><rect x="31" y="121" width="150" height="115" rx="19" fill={`url(#${glass})`} stroke="var(--glass-border)"/><text x="53" y="153" className="ea-tool-art__label">IDEA</text><text x="53" y="187" className="ea-tool-art__text">Plan a garden</text><path className="ea-illustration-arrow" d="M184 179h48m-12-10 12 10-12 10" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></g>
    <g className="ea-illustration-layer ea-prompt-document" filter={`url(#${shadow})`}><rect x="241" y="42" width="324" height="294" rx="22" fill={`url(#${glass})`} stroke="var(--glass-border)"/><path d="M261 43h284" stroke="white" strokeOpacity=".84" strokeWidth="2"/><text x="269" y="80" className="ea-tool-art__label">STRUCTURED PROMPT</text>
      <g className="ea-prompt-row"><rect x="266" y="99" width="274" height="48" rx="11" fill="var(--surface-primary)" fillOpacity=".66" stroke="var(--glass-border)"/><text x="281" y="119" className="ea-tool-art__section">ROLE</text><text x="281" y="137" className="ea-tool-art__small">Patient gardening guide</text></g>
      <g className="ea-prompt-row"><rect x="266" y="158" width="274" height="48" rx="11" fill="var(--surface-primary)" fillOpacity=".66" stroke="var(--glass-border)"/><text x="281" y="178" className="ea-tool-art__section">OBJECTIVE</text><text x="281" y="196" className="ea-tool-art__small">Plan a small seasonal garden</text></g>
      <g className="ea-prompt-row"><rect x="266" y="217" width="274" height="48" rx="11" fill="var(--surface-primary)" fillOpacity=".66" stroke="var(--glass-border)"/><text x="281" y="237" className="ea-tool-art__section">REQUIREMENTS</text><text x="281" y="255" className="ea-tool-art__small">List plants, timing and supplies</text></g>
      <g className="ea-prompt-row"><rect x="266" y="276" width="274" height="42" rx="11" fill="#e9e5ff" fillOpacity=".65" stroke="var(--glass-border)"/><text x="281" y="302" className="ea-tool-art__section">OUTPUT / SIMPLE CHECKLIST</text></g>
    </g>
  </>}</SvgShell>;
}
