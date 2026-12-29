const words = {
  en: "Good morning",
  ml: "\u0d38\u0d41\u0d2a\u0d4d\u0d30\u0d2d\u0d3e\u0d24\u0d02",
  ar: "\u0635\u0628\u0627\u062d \u0627\u0644\u062e\u064a\u0631",
};

/** Static, original SVG product illustration. It uses app theme tokens through CSS. */
export default function HeroIllustration({ className = "", decorative = false }) {
  return <svg className={`hero-illustration ${className}`.trim()} viewBox="0 0 760 540" role={decorative ? undefined : "img"} aria-hidden={decorative || undefined} aria-labelledby={decorative ? undefined : "hero-illustration-title hero-illustration-desc"}>
    {!decorative && <><title id="hero-illustration-title">English Assistant language workspace</title><desc id="hero-illustration-desc">Layered glass cards show English to Malayalam and Arabic translation, a corrected sentence, and a structured AI prompt around a flowing blue ribbon.</desc></>}
    <defs>
      <linearGradient id="ribbonFill" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d9edff" stopOpacity=".24"/><stop offset=".48" stopColor="#1687ed" stopOpacity=".48"/><stop offset="1" stopColor="#a8baff" stopOpacity=".25"/></linearGradient>
      <linearGradient id="ribbonEdge" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#fff" stopOpacity=".12"/><stop offset=".55" stopColor="#dff3ff" stopOpacity=".88"/><stop offset="1" stopColor="#fff" stopOpacity=".2"/></linearGradient>
      <linearGradient id="cardFill" x1="0" y1="0" x2=".85" y2="1"><stop stopColor="var(--surface-primary)" stopOpacity=".93"/><stop offset="1" stopColor="var(--accent-soft)" stopOpacity=".78"/></linearGradient>
      <linearGradient id="lavenderFill" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f2edff" stopOpacity=".94"/><stop offset="1" stopColor="#dbe9ff" stopOpacity=".72"/></linearGradient>
      <filter id="cardShadow" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur in="SourceAlpha" stdDeviation="9"/><feOffset dy="10"/><feComponentTransfer><feFuncA type="linear" slope=".16"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <filter id="ribbonBlur" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="16"/></filter>
    </defs>
    <ellipse cx="390" cy="474" rx="270" ry="28" fill="#24486c" opacity=".08" filter="url(#ribbonBlur)"/>
    <g className="hero-illustration__ribbon" fill="none" strokeLinecap="round">
      <path d="M56 337C177 210 206 412 330 319S497 133 704 196" stroke="#1687ed" strokeOpacity=".16" strokeWidth="82" filter="url(#ribbonBlur)"/>
      <path d="M46 332C171 207 206 405 327 314S493 127 710 189" stroke="url(#ribbonFill)" strokeWidth="64"/>
      <path d="M48 313C168 193 207 386 328 297S496 111 710 170" stroke="url(#ribbonEdge)" strokeWidth="2"/>
      <path d="M48 350C171 229 208 424 330 332S495 145 709 208" stroke="#fff" strokeOpacity=".43" strokeWidth="1.5"/>
    </g>
    <g className="hero-illustration__translation" filter="url(#cardShadow)" transform="rotate(-5 190 142)">
      <rect x="55" y="72" width="258" height="143" rx="19" fill="url(#cardFill)" stroke="var(--glass-border)" strokeWidth="1.5"/>
      <path d="M74 73h220" stroke="#fff" strokeOpacity=".76" strokeWidth="2"/>
      <text x="78" y="104" className="hero-illustration__eyebrow">TRANSLATION</text>
      <text x="78" y="137" className="hero-illustration__text">{words.en}</text>
      <path d="M80 155h27" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round"/><path d="m101 150 6 5-6 5" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <text x="119" y="168" className="hero-illustration__translation-text" lang="ml">{words.ml}</text>
      <circle cx="284" cy="99" r="10" fill="var(--accent-soft)"/><path d="M280 99h8m-4-4v8" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round"/>
    </g>
    <g className="hero-illustration__correction" filter="url(#cardShadow)" transform="rotate(4 500 129)">
      <rect x="429" y="55" width="254" height="158" rx="18" fill="url(#cardFill)" stroke="var(--glass-border)" strokeWidth="1.5"/>
      <path d="M448 56h214" stroke="#fff" strokeOpacity=".75" strokeWidth="2"/>
      <text x="451" y="87" className="hero-illustration__eyebrow">WRITING CLARITY</text>
      <text x="451" y="119" className="hero-illustration__body">She go to work.</text>
      <path d="M451 124h24" stroke="#ef8e91" strokeWidth="2" strokeDasharray="2 3"/>
      <path d="M452 143h18" stroke="#43ae87" strokeWidth="2" strokeLinecap="round"/><text x="481" y="151" className="hero-illustration__body">She goes to work.</text>
      <circle cx="651" cy="180" r="13" fill="#dff4eb"/><path d="m645 180 4 4 8-9" fill="none" stroke="#238b67" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </g>
    <g className="hero-illustration__prompt" filter="url(#cardShadow)" transform="rotate(-2 419 377)">
      <rect x="286" y="288" width="336" height="199" rx="20" fill="url(#lavenderFill)" stroke="var(--glass-border)" strokeWidth="1.5"/>
      <path d="M305 289h297" stroke="#fff" strokeOpacity=".82" strokeWidth="2"/>
      <text x="311" y="322" className="hero-illustration__eyebrow">PROMPT BUILDER</text>
      <text x="311" y="352" className="hero-illustration__body">Plan a small garden</text>
      <rect x="311" y="371" width="286" height="83" rx="12" fill="var(--surface-primary)" fillOpacity=".68" stroke="var(--glass-border)"/>
      <text x="326" y="395" className="hero-illustration__section">ROLE</text><text x="377" y="395" className="hero-illustration__detail">Patient gardening guide</text>
      <text x="326" y="418" className="hero-illustration__section">GOAL</text><text x="377" y="418" className="hero-illustration__detail">Create a simple growing plan</text>
      <text x="326" y="441" className="hero-illustration__section">OUTPUT</text><text x="377" y="441" className="hero-illustration__detail">Steps, timing and supplies</text>
    </g>
    <g className="hero-illustration__arabic" filter="url(#cardShadow)" transform="rotate(5 183 407)">
      <rect x="68" y="377" width="176" height="76" rx="18" fill="url(#cardFill)" stroke="var(--glass-border)" strokeWidth="1.5"/>
      <path d="M85 378h142" stroke="#fff" strokeOpacity=".8" strokeWidth="2"/>
      <text x="88" y="402" className="hero-illustration__eyebrow">ARABIC</text>
      <text x="224" y="433" textAnchor="end" direction="rtl" unicodeBidi="plaintext" lang="ar" className="hero-illustration__translation-text">{words.ar}</text>
    </g>
  </svg>;
}
