import { useId } from 'react';
import './hero-illustration.css';

const description = 'A flowing blue ribbon connects English and Malayalam translation cards, a writing correction, and a structured AI prompt.';

/** Rights-safe inline artwork used in the public project; layout stays responsive. */
export default function HeroIllustration({
  theme = 'light', layout = 'auto', decorative = false, className = '',
}) {
  const safeId = useId().replace(/:/g, '');
  const dark = theme === 'dark';
  const p = `ea-hero-${safeId}`;
  const text = dark ? '#edf4ff' : '#24354b';
  const muted = dark ? '#c1d0e2' : '#596b80';
  const card = dark ? '#27374b' : '#ffffff';
  const cardAlt = dark ? '#202d3f' : '#f7faff';
  return (
    <div className={`ea-hero-art ea-hero-art--${layout} ${className}`.trim()}>
      <svg className="ea-hero-art__fallback" viewBox="0 0 800 530" role={decorative ? undefined : 'img'}
        aria-label={decorative ? undefined : description} aria-hidden={decorative || undefined}
        focusable="false" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id={`${p}-ribbon`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#a9d9ff"/><stop offset=".48" stopColor="#5e9fe8"/><stop offset="1" stopColor="#b9b7f4"/>
          </linearGradient>
          <linearGradient id={`${p}-glass`} x1="0" y1="0" x2=".9" y2="1">
            <stop stopColor={dark ? '#a4d5ff' : '#dff1ff'} stopOpacity=".76"/><stop offset="1" stopColor={dark ? '#647fa7' : '#ffffff'} stopOpacity=".9"/>
          </linearGradient>
          <filter id={`${p}-shadow`} x="-.2" y="-.2" width="1.4" height="1.5">
            <feDropShadow dx="0" dy="10" stdDeviation="11" floodColor={dark ? '#000000' : '#6b88a8'} floodOpacity={dark ? '.25' : '.18'}/>
          </filter>
        </defs>
        <path d="M34 364C159 195 206 424 351 275S575 117 763 198" fill="none" stroke={`url(#${p}-ribbon)`} strokeWidth="42" strokeLinecap="round" opacity=".62"/>
        <path d="M34 354C159 185 206 414 351 265S575 107 763 188" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".55"/>
        <g filter={`url(#${p}-shadow)`}>
          <rect x="37" y="68" width="258" height="120" rx="20" fill={card} fillOpacity=".94" stroke={dark ? '#aec9e4' : '#c5d8e9'}/>
          <path d="M54 69h224" stroke="#fff" strokeWidth="2" opacity=".85"/>
          <text x="59" y="99" fill={muted} fontSize="13" fontFamily="system-ui, sans-serif" letterSpacing="1.2">ENGLISH</text>
          <text x="59" y="147" fill={text} fontSize="26" fontFamily="system-ui, sans-serif">Good morning</text>
          <rect x="502" y="43" width="253" height="124" rx="20" fill={card} fillOpacity=".94" stroke={dark ? '#aec9e4' : '#c5d8e9'}/>
          <path d="M519 44h220" stroke="#fff" strokeWidth="2" opacity=".85"/>
          <text x="524" y="76" fill={muted} fontSize="13" fontFamily="system-ui, sans-serif" letterSpacing="1.2">MALAYALAM</text>
          <text x="524" y="126" fill={text} fontSize="27" fontFamily="system-ui, sans-serif" lang="ml">സുപ്രഭാതം</text>
          <rect x="68" y="286" width="318" height="180" rx="20" fill={cardAlt} fillOpacity=".96" stroke={dark ? '#94a9c3' : '#cfdae6'}/>
          <text x="91" y="320" fill={muted} fontSize="13" fontFamily="system-ui, sans-serif" letterSpacing="1.1">WRITING CHECK</text>
          <text x="92" y="361" fill={text} fontSize="21" fontFamily="system-ui, sans-serif">She go to work.</text>
          <path d="M92 368h101" stroke="#e58c98" strokeWidth="2" strokeDasharray="4 4"/>
          <rect x="89" y="390" width="276" height="55" rx="12" fill={dark ? '#30453f' : '#eff9f3'} stroke={dark ? '#658675' : '#c7e3d1'}/>
          <text x="107" y="424" fill={text} fontSize="19" fontFamily="system-ui, sans-serif">She goes to work.</text>
          <rect x="423" y="258" width="323" height="208" rx="20" fill={card} fillOpacity=".96" stroke={dark ? '#aec9e4' : '#c5d8e9'}/>
          <text x="448" y="293" fill={muted} fontSize="13" fontFamily="system-ui, sans-serif" letterSpacing="1.1">STRUCTURED PROMPT</text>
          <rect x="448" y="315" width="122" height="38" rx="9" fill={dark ? '#344961' : '#edf5ff'}/>
          <rect x="583" y="315" width="135" height="38" rx="9" fill={dark ? '#45425d' : '#f2efff'}/>
          <text x="461" y="340" fill={text} fontSize="14" fontFamily="system-ui, sans-serif">Objective</text>
          <text x="596" y="340" fill={text} fontSize="14" fontFamily="system-ui, sans-serif">Requirements</text>
          <path d="M450 382h257M450 399h208M450 416h236" stroke={dark ? '#778da8' : '#cad6e2'} strokeWidth="5" strokeLinecap="round"/>
        </g>
      </svg>
    </div>
  );
}
