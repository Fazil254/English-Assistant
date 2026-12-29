import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Check, CheckCheck, CircleHelp, Languages, LockKeyhole, MessageSquareText, Sparkles, SpellCheck2, WandSparkles } from "lucide-react";
import AppearanceControl from "../components/AppearanceControl";
import AnimatedNavLink from "../components/AnimatedNavLink";
import HeroIllustration from "../components/hero/HeroIllustration";
import OrganicBackground from "../components/hero/OrganicBackground";
import { PromptEngineeringIllustration, TextCheckerIllustration, TranslatorIllustration } from "../components/hero/ToolIllustrations";
import { useAppearance } from "../context/AppearanceContext";
import useViewportMotion from "../components/useViewportMotion";

const features = [
  { id: "translator", Icon: Languages, title: "Translate with care", copy: "Move between English, Malayalam, Hindi, Tamil and Arabic.", Illustration: TranslatorIllustration },
  { id: "checker", Icon: SpellCheck2, title: "Write with clarity", copy: "Review spelling and grammar suggestions in context.", Illustration: TextCheckerIllustration },
  { id: "prompt-generator", Icon: Sparkles, title: "Shape a stronger prompt", copy: "Turn an idea into a structured prompt, then refine it.", Illustration: PromptEngineeringIllustration },
];

function setSurfacePointerLight(event) {
  if (event.pointerType === "touch" || document.documentElement.dataset.motion === "off" || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
  const bounds = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--surface-pointer-x", `${event.clientX - bounds.left}px`);
  event.currentTarget.style.setProperty("--surface-pointer-y", `${event.clientY - bounds.top}px`);
}

function clearSurfacePointerLight(event) {
  event.currentTarget.style.removeProperty("--surface-pointer-x");
  event.currentTarget.style.removeProperty("--surface-pointer-y");
}

function HomeFeature({ feature, index }) {
  const { ref, isVisible, hasEntered } = useViewportMotion();
  const { id, Icon, title, copy: description, Illustration } = feature;
  return <article ref={ref} data-motion-visible={isVisible} data-motion-entered={hasEntered} className="v3-home-feature motion-section-entry">
    <div className="v3-home-feature-art" data-reverse={index === 1} onPointerMove={setSurfacePointerLight} onPointerLeave={clearSurfacePointerLight}><Illustration/></div>
    <div className="v3-home-feature-copy"><span className="v3-home-feature-icon"><Icon aria-hidden="true"/></span><span className="section-kicker">0{index + 1} / {id.replace("-", " ")}</span><h3>{title}</h3><p>{description}</p><Link to={`/${id}`}>Explore {title.toLowerCase()} <ArrowUpRight aria-hidden="true"/></Link></div>
  </article>;
}

export default function Home() {
  const [feedback, setFeedback] = useState("");
  const [saved, setSaved] = useState(false);
  const savedTimer = useRef(null);
  const { resolvedTheme } = useAppearance();
  const { ref: heroMotionRef, isVisible: heroIsVisible } = useViewportMotion();
  const [playIntro] = useState(() => {
    try { return window.sessionStorage.getItem("ea:home-intro-seen") !== "1"; }
    catch { return true; }
  });
  useEffect(() => {
    if (playIntro) { try { window.sessionStorage.setItem("ea:home-intro-seen", "1"); } catch { /* Entrance remains a one-time visual detail when storage is unavailable. */ } }
  }, [playIntro]);
  useEffect(() => () => window.clearTimeout(savedTimer.current), []);

  function saveFeedback(event) {
    event.preventDefault();
    if (!feedback.trim()) return;
    try {
      const previous = JSON.parse(localStorage.getItem("english-assistant-feedback") || "[]");
      localStorage.setItem("english-assistant-feedback", JSON.stringify([...previous, { text: feedback.trim(), savedAt: new Date().toISOString() }].slice(-20)));
      setFeedback(""); setSaved(true); window.clearTimeout(savedTimer.current);
      savedTimer.current = window.setTimeout(() => setSaved(false), 2400);
    } catch { setSaved(false); }
  }

  return <div data-motion-visible={heroIsVisible} className={`v3-home${playIntro ? " v3-home--intro" : ""}`}>
    <header className="v3-home-header glass-surface">
      <Link className="v3-home-brand" to="/" aria-label="English Assistant home"><span className="brand-mark" aria-hidden="true">e</span><span>English Assistant</span></Link>
      <nav className="v3-home-nav" aria-label="Homepage navigation"><a href="#tools"><Sparkles aria-hidden="true"/> Tools</a><a href="#how-it-works"><CircleHelp aria-hidden="true"/> How it works</a><AnimatedNavLink to="/dashboard">Workspace</AnimatedNavLink></nav>
      <div className="v3-home-header-actions"><AppearanceControl compact/><AnimatedNavLink to="/dashboard" className="animated-button animated-button--primary v3-home-cta" icon={ArrowRight}>Get Started</AnimatedNavLink></div>
    </header>

    <main>
      <section ref={heroMotionRef} data-motion-visible={heroIsVisible} className="v3-home-hero" aria-labelledby="v3-home-title">
        <OrganicBackground variant="ribbon" className="v3-home-hero-ribbon"/>
        <div className="v3-home-hero-copy">
          <span className="v3-home-eyebrow"><span/> A thoughtful language workspace</span>
          <h1 className="motion-heading-reveal" id="v3-home-title">Better words.<br/><em>Limitless ideas.</em></h1>
          <p>Translate clearly, improve your writing, and shape ideas into useful prompts.</p>
          <div className={`v3-home-actions${playIntro ? " motion-soft-stagger" : ""}`}><AnimatedNavLink to="/dashboard" className="animated-button animated-button--primary" icon={ArrowRight}>Get Started</AnimatedNavLink><a className="animated-button animated-button--secondary" href="#tools">Explore Tools <ArrowDownRight aria-hidden="true"/></a></div>
          <p className="v3-home-privacy"><LockKeyhole aria-hidden="true"/> Your work stays in your browser until you submit it to a configured provider.</p>
        </div>
        <div className="v3-home-hero-art" onPointerMove={setSurfacePointerLight} onPointerLeave={clearSurfacePointerLight}><HeroIllustration theme={resolvedTheme} layout="auto"/></div>
      </section>

      <section className="v3-home-tools" id="tools" aria-labelledby="v3-tools-title"><div className="v3-home-section-heading"><span className="section-kicker">A focused set of tools</span><h2 id="v3-tools-title">Make room for clearer thinking.</h2></div>
        <div className="v3-home-feature-list">{features.map((feature, index) => <HomeFeature feature={feature} index={index} key={feature.id} />)}</div>
      </section>

      <section className="v3-home-how" id="how-it-works" aria-labelledby="v3-how-title"><div><span className="section-kicker">A simple workflow</span><h2 id="v3-how-title">From first draft to ready to share.</h2><p>Stay in control of every suggestion and result.</p></div><ol>{[["01","Bring an idea","Start with a sentence, a translation or a rough thought."],["02","Choose a tool","Use the workspace that fits the task."],["03","Review the result","Keep what helps and edit what does not."],["04","Take it with you","Copy your text when you are ready."]].map(([number,title,description])=><li key={number}><span>{number}</span><div><strong>{title}</strong><p>{description}</p></div></li>)}</ol></section>

      <section className="v3-home-privacy-note"><LockKeyhole aria-hidden="true"/><div><span className="section-kicker">Privacy, clearly stated</span><p>Drafts and this feedback note are stored in this browser. Translation, grammar, spelling and AI requests send the submitted text to the provider configured for that feature. Review provider output before sharing.</p></div></section>

      <section className="v3-home-feedback" aria-labelledby="v3-feedback-title"><div className="v3-home-feedback-copy"><MessageSquareText aria-hidden="true"/><span className="section-kicker">Help shape the workspace</span><h2 id="v3-feedback-title">A note for your next visit.</h2><p>Suggestions are saved locally in this browser and are not sent to a server.</p></div><form onSubmit={saveFeedback}><label className="sr-only" htmlFor="local-feedback">Your feedback or suggestion</label><textarea id="local-feedback" value={feedback} onChange={event=>setFeedback(event.target.value)} maxLength={1500} rows={3} placeholder="What would make your workflow better?"/><div><span className="count-meta">Saved only on this device · 1500 characters max</span><button className="btn btn-primary" type="submit" disabled={!feedback.trim()}><span className="btn-content">{saved ? "Saved locally" : "Save note"} {saved ? <Check aria-hidden="true"/> : <ArrowUpRight aria-hidden="true"/>}</span></button></div></form></section>
    </main>
    <footer className="v3-home-footer"><Link className="v3-home-footer-brand" to="/">English Assistant</Link><span>Thoughtful tools for language and ideas.</span><div><Link to="/dashboard">Open workspace <ArrowRight aria-hidden="true"/></Link><Link to="/settings">Preferences</Link></div></footer>
  </div>;
}
