import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, Check, Copy, Download, Home, Languages, RefreshCw, Search, Sparkles, SpellCheck2, Trash2, Undo2 } from "lucide-react";
import AnimatedButton from "../components/AnimatedButton";
import AppearanceControl from "../components/AppearanceControl";
import FloatingGlassNavigation from "../components/glass/FloatingGlassNavigation";
import GlassDropdown from "../components/glass/GlassDropdown";
import GlassSkeleton from "../components/glass/GlassSkeleton";
import { GlassBottomSheet, GlassModal } from "../components/glass/GlassOverlays";
import { GlassCheckbox, GlassRadio, GlassSegmented, GlassSlider, GlassToggle } from "../components/glass/GlassControls";
import HeroIllustrationShowcase from "../components/hero/HeroIllustrationShowcase";
import OrganicBackground from "../components/hero/OrganicBackground";
import ProductEmptyState from "../components/hero/ProductEmptyState";
import HeroIllustration from "../components/hero/HeroIllustration";
import { PromptEngineeringIllustration, TextCheckerIllustration, TranslatorIllustration } from "../components/hero/ToolIllustrations";
import { useSounds } from "../context/SoundContext";
import { useAppearance } from "../context/AppearanceContext";
import useViewportMotion from "../components/useViewportMotion";

const colorTokens = ["bg-primary", "surface-primary", "surface-secondary", "text-primary", "text-secondary", "accent", "success", "warning", "danger"];
const spacingTokens = ["space-1", "space-2", "space-3", "space-4", "space-5", "space-6", "space-8", "space-10"];
const radiusTokens = ["radius-sm", "radius-md", "radius-lg", "radius-xl"];
const segmentOptions = [{ value: "translate", label: "Translate" }, { value: "write", label: "Writing" }, { value: "prompt", label: "Prompt" }];
const dropdownOptions = [{ value: "balanced", label: "Balanced" }, { value: "concise", label: "Concise" }, { value: "detailed", label: "Detailed" }];
const navOptions = [{ value: "workspace", label: "Workspace", icon: Home }, { value: "translate", label: "Translate", icon: Languages }, { value: "writing", label: "Writing", icon: SpellCheck2 }, { value: "prompt", label: "Prompt AI", icon: Sparkles }];

function LanguageSwapPreview() {
  const [languages, setLanguages] = useState(["English", "Malayalam"]);
  const [swapping, setSwapping] = useState(false);
  const timer = useRef(null);
  const { play } = useSounds();
  useEffect(() => () => window.clearTimeout(timer.current), []);
  function swap() {
    if (swapping) return;
    play("language-swap");
    const reduced = document.documentElement.dataset.motion === "off" || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced) {
      setLanguages(([source, target]) => [target, source]);
      return;
    }
    setSwapping(true);
    timer.current = window.setTimeout(() => {
      setLanguages(([source, target]) => [target, source]);
      setSwapping(false);
    }, 460);
  }
  return <div className={`translator-language-bar ui-kit-swap-preview${swapping ? " is-swapping" : ""}`} aria-label="Language swap motion preview">
    <span className="translator-swap-highlight" aria-hidden="true" />
    {swapping && <><span className="swap-travel-label swap-travel-label--source">{languages[0]}</span><span className="swap-travel-label swap-travel-label--target">{languages[1]}</span></>}
    <label><span className="field-label">From</span><select aria-label="Preview source language" disabled={swapping} value={languages[0]} onChange={(event) => setLanguages([event.target.value, languages[1]])}><option>English</option><option>Malayalam</option></select></label>
    <button type="button" className="translator-swap" data-sound-managed="true" onClick={swap} disabled={swapping} aria-label="Swap preview languages"><ArrowLeftRight aria-hidden="true" /></button>
    <label><span className="field-label">To</span><select aria-label="Preview target language" disabled={swapping} value={languages[1]} onChange={(event) => setLanguages([languages[0], event.target.value])}><option>English</option><option>Malayalam</option></select></label>
  </div>;
}

function MotionReplayCard({ title, description, children, wide = false }) {
  const [replayKey, setReplayKey] = useState(0);
  const { ref, isVisible } = useViewportMotion();
  return <article ref={ref} data-motion-visible={isVisible} className={`ui-kit-motion-card${wide ? " ui-kit-motion-card--wide" : ""}`}>
    <strong>{title}</strong><small>{description}</small>
    <div key={replayKey} className="ui-kit-motion-preview">{children}</div>
    <button type="button" className="btn btn-secondary" onClick={() => setReplayKey((value) => value + 1)}>Replay animation</button>
  </article>;
}

export default function UiKit() {
  const { resolvedTheme } = useAppearance();
  const { enabled: soundsEnabled, typingEnabled, playTyping } = useSounds();
  const [checked, setChecked] = useState(true);
  const [enabled, setEnabled] = useState(true);
  const [selectedRadio, setSelectedRadio] = useState("acrylic");
  const [segment, setSegment] = useState("translate");
  const [range, setRange] = useState(42);
  const [dropdown, setDropdown] = useState("balanced");
  const [language, setLanguage] = useState("en");
  const [nav, setNav] = useState("workspace");
  const [modal, setModal] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [buttonDemoState, setButtonDemoState] = useState("idle");
  const [pagePreview, setPagePreview] = useState(0);
  const [soundDemoToggle, setSoundDemoToggle] = useState(false);
  const [soundDemoNav, setSoundDemoNav] = useState("workspace");
  const buttonDemoTimer = useRef(null);

  useEffect(() => () => window.clearTimeout(buttonDemoTimer.current), []);

  function runButtonDemo() {
    if (buttonDemoState === "loading") return;
    window.clearTimeout(buttonDemoTimer.current);
    setButtonDemoState("loading");
    buttonDemoTimer.current = window.setTimeout(() => {
      setButtonDemoState("success");
      buttonDemoTimer.current = window.setTimeout(() => setButtonDemoState("idle"), 1200);
    }, 680);
  }

  return <div className="ui-kit page-transition">
    <header className="ui-kit-hero">
      <div><span className="page-eyebrow">V3 design foundations</span><h1>Liquid Glass UI Kit</h1><p>Transparent acrylic controls, soft optical depth, and clear interaction states from the shared application system.</p></div>
      <AppearanceControl />
    </header>

    <section className="ui-kit-section"><div className="ui-kit-heading"><div><span className="section-kicker">Appearance</span><h2>Light and dark materials</h2></div></div>
      <div className="ui-kit-theme-pair">
        {["light", "dark"].map((theme) => <article className="ui-kit-theme-stage" data-theme={theme} key={theme}><span className="section-kicker">{theme === "light" ? "Light" : "Dark"} appearance</span><div className="ui-kit-material-window"><div className="ui-kit-material-window__top"><span /><span /><span /></div><div className="ui-kit-material-window__body"><div className="ui-kit-material-card"><small>GLASS SURFACE</small><strong>Layered, readable depth</strong><p>Soft transmission. Defined edges. A calm material hierarchy.</p></div><button className="ui-kit-material-chip" type="button"><Check aria-hidden="true"/> Selected layer</button></div></div></article>)}
      </div>
      <div className="ui-kit-swatches">{colorTokens.map((token) => <div className="ui-kit-swatch" key={token}><span style={{ background: `var(--${token})` }} /><code>--{token}</code></div>)}</div>
    </section>

    <section className="ui-kit-section"><span className="section-kicker">Type and geometry</span><h2>Hierarchy, spacing and shape</h2><div className="ui-kit-type"><h1>Hero heading</h1><h2>Page and section heading</h2><p>System typography keeps tool instructions and results readable in both appearances.</p><small>Caption · helper text · 12px</small><div className="ui-kit-editor-sample">English: Good morning · Malayalam: സുപ്രഭാതം · Hindi: सुप्रभात · Tamil: காலை வணக்கம் · Arabic: <b lang="ar" dir="rtl">صباح الخير</b></div></div>
      <div className="ui-kit-scales"><div><b>Spacing</b>{spacingTokens.map((token) => <span key={token}><code>{token}</code><i style={{ width: `var(--${token})` }} /></span>)}</div><div><b>Corner radius</b>{radiusTokens.map((token) => <span key={token}><code>{token}</code><i style={{ borderRadius: `var(--${token})` }} /></span>)}</div></div>
    </section>

    <section className="ui-kit-section"><span className="section-kicker">Surface materials</span><h2>Reflective acrylic layers</h2><div className="ui-kit-materials"><article className="glass-surface">Frosted glass <small>Navigation and headers</small></article><article className="ui-kit-acrylic">Transparent acrylic <small>Controls and selection surfaces</small></article><article className="ui-kit-elevated">Elevated glass <small>Menus, popovers and dialogs</small></article><article className="ui-kit-reading">Solid reading surface <small>Editors and long results</small></article></div><div className="ui-kit-organic"><span>Organic ribbon material</span><svg viewBox="0 0 720 130" role="img" aria-label="Abstract blue and silver flowing ribbon"><path d="M-10 82C115 4 201 127 335 57S565 12 730 69"/><path d="M-10 105C130 28 210 145 355 75S570 35 730 91"/></svg></div></section>

    <section className="ui-kit-section"><span className="section-kicker">Acrylic actions</span><h2>Buttons and interaction states</h2><div className="ui-kit-row ui-kit-button-samples"><AnimatedButton variant="primary">Primary</AnimatedButton><AnimatedButton variant="secondary">Secondary</AnimatedButton><AnimatedButton variant="transparent">Transparent acrylic</AnimatedButton><AnimatedButton variant="outline">Outline</AnimatedButton><AnimatedButton variant="ghost">Ghost</AnimatedButton><AnimatedButton variant="destructive" icon={Trash2}>Destructive</AnimatedButton><AnimatedButton variant="primary" loading>Loading</AnimatedButton><AnimatedButton variant="success" icon={Check}>Success</AnimatedButton><AnimatedButton variant="error">Error</AnimatedButton><AnimatedButton variant="primary" disabled>Disabled</AnimatedButton><button className="glass-icon-button" type="button" aria-label="Copy sample"><Copy aria-hidden="true"/></button></div><div className="ui-kit-glass-button-themes" aria-label="Light and dark glass button previews">{["light", "dark"].map((theme) => <article className="ui-kit-theme-stage ui-kit-glass-button-stage" data-theme={theme} key={theme}><span className="section-kicker">{theme === "light" ? "Light" : "Dark"} glass</span><div className="ui-kit-glass-button-stage__row"><AnimatedButton variant="primary">Normal · Hover</AnimatedButton><AnimatedButton variant="secondary" aria-pressed="true">Selected</AnimatedButton><AnimatedButton variant="outline" className="ui-kit-focus-sample">Keyboard focus</AnimatedButton><AnimatedButton variant="primary" disabled>Disabled</AnimatedButton></div><small>Hover, hold, or tab to the outlined control to inspect its interaction state.</small></article>)}</div><div className="ui-kit-motion-demo"><span><strong>Loading to success</strong><small>Runs a local 680ms state preview; no service request is made.</small></span><AnimatedButton variant={buttonDemoState === "success" ? "success" : "primary"} icon={buttonDemoState === "success" ? Check : undefined} loading={buttonDemoState === "loading"} onClick={runButtonDemo} aria-live="polite">{buttonDemoState === "loading" ? "Working" : buttonDemoState === "success" ? "Ready" : "Preview transition"}</AnimatedButton></div><p className="ui-kit-note">Hover, press, keyboard-focus, loading, success, error and disabled states use the shared button primitives. Press a sample to inspect its compressed state.</p></section>

    <section className="ui-kit-section"><span className="section-kicker">Selection controls</span><h2>Glass choices and fluid indicators</h2><div className="ui-kit-control-grid"><div className="ui-kit-control-card"><strong>Radio buttons</strong><div role="radiogroup" aria-label="Material choice" className="ui-kit-choice-list"><GlassRadio name="material" value="acrylic" checked={selectedRadio === "acrylic"} onChange={setSelectedRadio}>Acrylic</GlassRadio><GlassRadio name="material" value="frosted" checked={selectedRadio === "frosted"} onChange={setSelectedRadio}>Frosted</GlassRadio></div></div><div className="ui-kit-control-card"><strong>Checkbox</strong><GlassCheckbox checked={checked} onChange={setChecked}>Enable reflections</GlassCheckbox></div><div className="ui-kit-control-card"><strong>Toggle switch</strong><GlassToggle checked={enabled} onChange={setEnabled} label="Liquid response" description="Reflects current selection"/></div><div className="ui-kit-control-card ui-kit-control-card--wide"><strong>Segmented control</strong><GlassSegmented options={segmentOptions} value={segment} onChange={setSegment} label="Workspace mode"/></div><div className="ui-kit-control-card ui-kit-control-card--wide"><GlassSlider label="Acrylic intensity" value={range} onChange={setRange} min={0} max={100}/></div></div></section>

    <section className="ui-kit-section"><span className="section-kicker">Floating navigation</span><h2>Traveling selection layer</h2><p className="ui-kit-note">Choose an item to move the separate glass indicator. The live mobile app navigation uses this same reusable component and retains route, touch, and sound behavior.</p><FloatingGlassNavigation items={navOptions} value={nav} onChange={setNav} className="ui-kit-floating-nav" label="Component preview navigation"/></section>

    <section className="ui-kit-section" aria-labelledby="connected-motion-heading"><span className="section-kicker">Fluid UX · connected motion</span><h2 id="connected-motion-heading">Navigation, routes, theme and language</h2><div className="ui-kit-motion-grid"><article className="ui-kit-motion-card"><strong>Page arrival</strong><small>Uses the same restrained route-entry class as the application workspace.</small><div key={pagePreview} className="page-transition ui-kit-page-transition-sample" aria-live="polite"><span className="section-kicker">Workspace {pagePreview ? "B" : "A"}</span><b>{pagePreview ? "A calmer next step" : "A connected workspace"}</b><span>Shell stays in place while content enters.</span></div><button type="button" className="btn btn-secondary" onClick={() => setPagePreview((value) => 1 - value)}>Preview page arrival</button></article><article className="ui-kit-motion-card"><strong>Organic theme transition</strong><small>Uses the application’s existing 780ms Light/Dark wave. The control also updates your saved appearance.</small><AppearanceControl compact /></article><article className="ui-kit-motion-card ui-kit-motion-card--wide"><strong>Language swap</strong><small>Label travel, icon rotation and a moving acrylic highlight use the Translator’s shared motion styles.</small><LanguageSwapPreview /></article></div></section>

    <section className="ui-kit-section" aria-labelledby="sound-motion-heading"><span className="section-kicker">Sound Studio · interaction preview</span><h2 id="sound-motion-heading">Sound and motion stay together</h2><p className="ui-kit-note">Each demo uses the shared control and sound hook. Typing preview respects the saved master and typing toggles; no provider response is simulated.</p><div className="ui-kit-sound-motion-grid"><article><strong>Button press</strong><AnimatedButton variant="primary">Press preview</AnimatedButton></article><article><strong>Toggle</strong><GlassToggle checked={soundDemoToggle} onChange={setSoundDemoToggle} label="Sound demo toggle"/></article><article><strong>Navigation</strong><FloatingGlassNavigation items={navOptions} value={soundDemoNav} onChange={setSoundDemoNav} className="ui-kit-sound-nav" label="Sound demo navigation"/></article><article><strong>Theme wave · 780ms</strong><AppearanceControl compact/></article><article><strong>Language swap · 460ms</strong><LanguageSwapPreview/></article><article><strong>Typing tap</strong><button type="button" className="btn btn-secondary" data-sound-managed="true" onClick={() => playTyping("typing-normal")} disabled={!soundsEnabled || !typingEnabled}>Preview key tap</button><small>{soundsEnabled && typingEnabled ? "Current saved sound settings are active." : "Enable interface and typing sounds in Settings."}</small></article><article><strong>Loading to success</strong><AnimatedButton variant={buttonDemoState === "success" ? "success" : "primary"} icon={buttonDemoState === "success" ? Check : undefined} loading={buttonDemoState === "loading"} onClick={runButtonDemo}>{buttonDemoState === "loading" ? "Working" : buttonDemoState === "success" ? "Ready" : "Preview transition"}</AnimatedButton><small>Local 680ms presentation preview; no API request is made.</small></article></div></section>

    <section className="ui-kit-section" aria-labelledby="text-illustration-motion-heading"><span className="section-kicker">Fluid UX · text and illustration</span><h2 id="text-illustration-motion-heading">Content enters with a lighter touch</h2><p className="ui-kit-note">Each preview uses the shared illustration or reveal styles. Replay is local presentation only; sample artwork does not represent a live provider response.</p><div className="ui-kit-motion-grid">
      <MotionReplayCard title="Homepage hero entrance" description="A restrained headline reveal with the existing responsive hero artwork." wide><div className="ui-kit-home-motion-sample"><div><span className="section-kicker">A thoughtful language workspace</span><h3>Better words.<br/><em>Limitless ideas.</em></h3><p>Translate clearly, improve your writing, and shape ideas into useful prompts.</p><AnimatedButton variant="primary">Get Started</AnimatedButton></div><HeroIllustration theme={resolvedTheme} layout="auto" decorative/></div></MotionReplayCard>
      <MotionReplayCard title="Heading and soft stagger" description="Small upward movement and a brief blur-to-clear heading treatment."><div className="ui-kit-text-motion-demo"><span className="section-kicker">A considered sequence</span><h3>Make room for clearer thinking.</h3><p>Only the heading and lead line move; supporting details stay steady and readable.</p><span className="ui-kit-motion-caption">Short, one-time reveal</span></div></MotionReplayCard>
      <MotionReplayCard title="Organic liquid ribbon" description="The existing vector ribbon moves gently and pauses when this preview leaves view."><OrganicBackground variant="ribbon" className="ui-kit-motion-ribbon"/></MotionReplayCard>
      <MotionReplayCard title="Translator illustration" description="Speech cards and the translation arrow use the original shared SVG component."><TranslatorIllustration/></MotionReplayCard>
      <MotionReplayCard title="Writing correction" description="The correction surface and checkmark reveal on entry; example text remains illustrative."><TextCheckerIllustration/></MotionReplayCard>
      <MotionReplayCard title="AI document reveal" description="Idea and structured prompt layers appear in sequence without simulating generation."><PromptEngineeringIllustration/></MotionReplayCard>
    </div></section>

    <section className="ui-kit-section"><span className="section-kicker">Overlays and loading</span><h2>Elevated, accessible surfaces</h2><div className="ui-kit-overlay-grid"><div className="ui-kit-overlay-card"><h3>Animated dropdown</h3><GlassDropdown label="Output detail" options={dropdownOptions} value={dropdown} onChange={setDropdown}/></div><div className="ui-kit-overlay-card"><h3>Skeleton loading</h3><GlassSkeleton label="Prompt result loading preview" lines={3}/></div><div className="ui-kit-overlay-card"><h3>Accessible modal</h3><p>Opening and closing use the shared glass expansion. Escape closes it and focus returns to the trigger.</p><button className="btn btn-primary" type="button" onClick={() => setModal(true)}>Open modal</button></div><div className="ui-kit-overlay-card"><h3>Glass bottom sheet</h3><p>Fluid upward and downward movement with the same dialog keyboard support.</p><button className="btn btn-ghost" type="button" onClick={() => setSheet(true)}>Open bottom sheet</button></div></div></section>

    <section className="ui-kit-section"><span className="section-kicker">Inputs and editors</span><h2>Solid reading, glass controls</h2><div className="ui-kit-fields"><label>Text field<input type="text" placeholder="Write a short note"/></label><label>Search field<div className="ui-kit-search"><Search aria-hidden="true"/><input type="search" placeholder="Search tools"/></div></label><div className="ui-kit-field"><GlassDropdown label="Language selector" value={language} onChange={setLanguage} options={[{ value: "en", label: "English" }, { value: "ml", label: "Malayalam · സുപ്രഭാതം" }, { value: "hi", label: "Hindi · सुप्रभात" }, { value: "ta", label: "Tamil · காலை வணக்கம்" }, { value: "ar", label: "Arabic · صباح الخير" }]}/></div><label className="ui-kit-wide">Multilingual editor<textarea dir="auto" defaultValue="English: Good morning · Malayalam: സുപ്രഭാതം · Hindi: सुप्रभात · Tamil: காலை வணக்கம்"/></label><label className="ui-kit-wide">Arabic RTL sample<input lang="ar" dir="rtl" defaultValue="صباح الخير"/></label></div></section>

    <HeroIllustrationShowcase />
    <section className="ui-kit-section" aria-labelledby="organic-gallery-heading"><span className="section-kicker">Ambient surfaces</span><h2 id="organic-gallery-heading">Organic background gallery</h2><p className="ui-kit-note">Static, layered ribbon and curved section treatments prepared for restrained motion.</p><div className="ea-organic-gallery">{["light", "dark"].map((theme) => <article className="ea-organic-panel" data-theme={theme} key={theme}><h3>{theme === "light" ? "Light" : "Dark"} appearance</h3><div className="ea-organic-sample"><OrganicBackground variant="ribbon"/><span>Flowing acrylic ribbon</span></div><div className="ea-organic-sample ea-organic-sample--curve"><OrganicBackground variant="curve"/><span>Curved section boundary</span></div></article>)}</div></section>

    <section className="ui-kit-section" aria-labelledby="empty-gallery-heading"><span className="section-kicker">Compact feedback</span><h2 id="empty-gallery-heading">Empty-state gallery</h2><p className="ui-kit-note">Samples describe empty or unavailable states without claiming live service status.</p><div className="ea-empty-gallery">{[["translation", "No translation result", "Your translated text will appear here."], ["correction", "No corrections", "Run a writing check to see suggestions."], ["prompt", "No generated prompt", "Create or improve a prompt to view the result."], ["search", "No search results", "Try a different search phrase."], ["service", "Service unavailable", "The requested service did not return a result."], ["activity", "No activity", "There are no recent items to show."]].map(([kind, title, description]) => <ProductEmptyState key={kind} kind={kind} title={title} description={description}/>)}</div></section>

    <section className="ui-kit-section"><span className="section-kicker">Compact tools</span><h2>Floating toolbar</h2><div className="ui-kit-row glass-toolbar"><button type="button" className="glass-icon-button" aria-label="Copy"><Copy/></button><button type="button" className="glass-icon-button" aria-label="Undo"><Undo2/></button><button type="button" className="glass-icon-button" aria-label="Refresh"><RefreshCw/></button><button type="button" className="glass-icon-button" aria-label="Download"><Download/></button></div></section>

    <GlassModal open={modal} onClose={() => setModal(false)} title="Acrylic confirmation" description="A compact elevated dialog with focus management and Escape dismissal."><p>This original surface uses layered borders, reflection, and a soft shadow to separate it from the workspace.</p><div className="glass-dialog__actions"><button className="btn btn-ghost" type="button" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-primary" type="button" onClick={() => setModal(false)}>Confirm</button></div></GlassModal>
    <GlassBottomSheet open={sheet} onClose={() => setSheet(false)} title="Quick options" description="A responsive glass sheet with keyboard dismissal and focus return."><div className="glass-sheet-options"><button type="button" onClick={() => setSheet(false)}>Use current selection</button><button type="button" onClick={() => setSheet(false)}>View preferences</button></div></GlassBottomSheet>
  </div>;
}
