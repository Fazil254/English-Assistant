import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, Check, CheckCircle2, Copy, Languages,
  LockKeyhole, SpellCheck2, Sparkles, Trash2, ClipboardPaste, Undo2,
} from "lucide-react";
import AnimatedButton from "../components/AnimatedButton";
import { checkGrammar } from "../api/grammar";
import { checkSpelling } from "../api/spellchecker";
import { translateText } from "../api/translator";
import { generatePrompt } from "../api/promptGenerator";
import client from "../api/client";
import { useSounds } from "../context/SoundContext";
import PromptResult from "../components/PromptResult";
import CopyButton from "../components/CopyButton";
import { GlassSegmented } from "../components/glass/GlassControls";

const QUICK_LANGS = { en: "English", ml: "Malayalam", hi: "Hindi", ta: "Tamil", ar: "Arabic" };
const quickTargets = (source) => source === "en" ? ["ml", "hi", "ta", "ar"] : ["en"];

function QuickTextCheck() {
  const [text, setText] = useState("");
  const [mode, setMode] = useState("both");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [undoText, setUndoText] = useState(null);
  const checkVersion = useRef(0);
  const copiedTimer = useRef(null);
  const { play } = useSounds();

  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  async function runCheck(event) {
    event.preventDefault();
    if (!text.trim() || loading) return;
    const originalText = text;
    const version = ++checkVersion.current;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      let corrected = originalText;
      let spellingCount = 0;
      let grammarCount = 0;
      if (mode === "spelling" || mode === "both") {
        const spelling = await checkSpelling(corrected);
        corrected = spelling.corrected;
        spellingCount = spelling.errors.length;
      }
      if (mode === "grammar" || mode === "both") {
        const grammar = await checkGrammar(corrected);
        corrected = grammar.corrected;
        grammarCount = grammar.errors.length;
      }
      if (checkVersion.current === version) { setResult({ corrected, spellingCount, grammarCount }); play("correction-success"); }
    } catch (requestError) {
      if (checkVersion.current === version) { setError(requestError.message || "The text check could not be completed."); play("error"); }
    } finally {
      if (checkVersion.current === version) setLoading(false);
    }
  }

  async function pasteText() {
    setError("");
    try { const value = await navigator.clipboard.readText(); if (text && !window.confirm("Replace the current text with clipboard text?")) return; checkVersion.current += 1; setText(value.slice(0,5000)); setResult(null); setUndoText(null); setLoading(false); play("paste"); }
    catch { setError("Clipboard access was denied or is unavailable. You can paste with your keyboard."); play("error"); }
  }

  async function copyResult() {
    if (!result?.corrected) return;
    try {
      await navigator.clipboard.writeText(result.corrected);
      play("copy");
      setCopied(true);
      window.clearTimeout(copiedTimer.current);
      copiedTimer.current = window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setError("Clipboard access is unavailable in this browser.");
      play("error");
    }
  }

  return (
    <section className="quick-check-panel dashboard-tool dashboard-tool--check glass-card" aria-labelledby="quick-check-heading">
      <div className="section-heading section-heading--compact">
        <div><span className="section-kicker">Start with a sentence</span><h2 id="quick-check-heading">Quick text check</h2></div>
        <Link className="text-link" to="/checker">Full workspace <ArrowUpRight aria-hidden="true" /></Link>
      </div>
      <form onSubmit={runCheck}>
        <label className="sr-only" htmlFor="home-quick-check">Text to check</label>
        <textarea id="home-quick-check" className="quick-check-input" value={text} maxLength={5000} onChange={(event) => { checkVersion.current += 1; setText(event.target.value); setResult(null); setError(""); setUndoText(null); setLoading(false); }} placeholder="Write or paste a sentence to check…" rows={4} />
        <div className="editor-toolbar quick-check-toolbar"><button type="button" className="tool-action" data-sound-managed="true" onClick={pasteText}><span className="btn-content"><ClipboardPaste aria-hidden="true" /> Paste</span></button><button type="button" className="tool-action" data-sound-managed="true" disabled={!text} onClick={() => { setUndoText(text); checkVersion.current += 1; setText(""); setResult(null); setLoading(false); setError(""); play("clear"); }}><span className="btn-content"><Trash2 aria-hidden="true" /> Clear</span></button>{undoText !== null && <button type="button" className="tool-action" onClick={() => { setText(undoText); setUndoText(null); }}><span className="btn-content"><Undo2 aria-hidden="true" /> Undo</span></button>}</div>
        <div className="quick-check-controls">
          <GlassSegmented options={[["both", "Both"], ["spelling", "Spelling"], ["grammar", "Grammar"]].map(([value, label]) => ({ value, label }))} value={mode} onChange={setMode} label="Check type" />
          <span className="character-count">{text.length} / 5000</span>
          <AnimatedButton variant="primary" icon={SpellCheck2} type="submit" loading={loading} disabled={!text.trim()}>
            {loading ? "Checking…" : mode === "both" ? "Check all" : "Check text"}
          </AnimatedButton>
        </div>
      </form>
      {error && <p className="inline-error" role="alert">{error}</p>}
      {result && (
        <div className="quick-check-result" aria-live="polite">
          <div className="quick-result-heading"><span><CheckCircle2 aria-hidden="true" /> Reviewed text</span><button type="button" className="icon-action" data-sound-managed="true" onClick={copyResult} aria-label={copied ? "Copied result" : "Copy result"} title={copied ? "Copied" : "Copy result"}>{copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}</button></div>
          <p className="quick-result-text">{result.corrected}</p>
          <div className="quick-result-meta">
            {(mode === "both" || mode === "spelling") && <span>Spelling suggestions: {result.spellingCount}</span>}
            {(mode === "both" || mode === "grammar") && <span>Grammar suggestions: {result.grammarCount}</span>}
          </div>
        </div>
      )}
    </section>
  );
}

function ServiceAvailability() {
  const [status, setStatus] = useState("checking");
  useEffect(() => {
    let active = true;
    client.get("/health/").then(() => { if (active) setStatus("available"); }).catch(() => { if (active) setStatus("unavailable"); });
    return () => { active = false; };
  }, []);
  const labels = { checking: "Checking…", available: "Available · checked just now", unavailable: "Unavailable · check failed" };
  return (
    <section className="availability-panel" aria-label="Service availability">
      <div className={`availability-dot availability-dot--${status}`} aria-hidden="true" />
      <div className="availability-copy"><strong>Workspace API</strong><span>{labels[status]}</span></div>
      <span className="availability-note">Language and AI providers are checked when you use a tool.</span>
    </section>
  );
}

export default function Dashboard() {
  return (
    <div className="dashboard-page">
      <header className="dashboard-heading"><div><span className="page-eyebrow">Your workspace</span><h1>Dashboard</h1><p>Translate, refine a sentence or shape a prompt in one place.</p></div><ServiceAvailability /></header>
      <div className="dashboard-work-grid">
        <QuickTranslate />
        <QuickPrompt />
        <QuickTextCheck />
      </div>
      <section className="dashboard-shortcuts" aria-label="Open a full workspace">
        <span className="section-kicker">Continue in a full workspace</span>
        <div><Link to="/translator">Translator <ArrowUpRight aria-hidden="true" /></Link><Link to="/checker">Text checker <ArrowUpRight aria-hidden="true" /></Link><Link to="/prompt-generator">Prompt engineering <ArrowUpRight aria-hidden="true" /></Link><Link to="/settings">Preferences <ArrowUpRight aria-hidden="true" /></Link></div>
      </section>
      <aside className="dashboard-privacy"><LockKeyhole aria-hidden="true" /><p>Translation and AI requests go to the providers configured by this local installation. Some configurations send text to hosted services. Review provider settings before entering sensitive text.</p><Link to="/settings">Service details <ArrowRight aria-hidden="true" /></Link></aside>
    </div>
  );
}

function QuickTranslate() {
  const [text, setText] = useState("");
  const [source, setSource] = useState("en");
  const [target, setTarget] = useState("ml");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pasteError, setPasteError] = useState("");
  const [copied, setCopied] = useState(false);
  const requestId = useRef(0);
  const { play } = useSounds();
  async function run(event) {
    event.preventDefault(); if (!text.trim() || loading) return;
    const version = ++requestId.current;
    setLoading(true); setError("");
    try { const response = await translateText(text, source, target); if (requestId.current === version) { setResult(response.translation); play("translation-success"); } }
    catch (err) { if (requestId.current === version) { setError(err.message || "Translation is unavailable."); play("error"); } }
    finally { if (requestId.current === version) setLoading(false); }
  }
  function openFull() { try { sessionStorage.setItem("ea:translator-draft", JSON.stringify({ text, source, target })); } catch {} }
  async function copy() { try { await navigator.clipboard.writeText(result); play("copy"); setCopied(true); window.setTimeout(() => setCopied(false), 1300); } catch { setError("Clipboard access is unavailable in this browser."); play("error"); } }
  async function paste() { try { const value = await navigator.clipboard.readText(); requestId.current += 1; setLoading(false); setText(value.slice(0, 5000)); setResult(""); setError(""); setPasteError(""); play("paste"); } catch { setPasteError("Clipboard access is unavailable. You can paste with your keyboard."); play("error"); } }
  return <section className="dashboard-tool glass-card dashboard-tool--translation" aria-labelledby="quick-translate-heading"><div className="section-heading section-heading--compact"><div><span className="section-kicker">Language</span><h2 id="quick-translate-heading">Quick translator</h2></div><Languages aria-hidden="true" /></div>
    <form onSubmit={run}><div className="dashboard-language-row"><label><span className="sr-only">Source language</span><select value={source} aria-label="Source language" onChange={(e) => { const next = e.target.value; requestId.current += 1; setLoading(false); setSource(next); if (!quickTargets(next).includes(target)) setTarget(next === "en" ? "ml" : "en"); setResult(""); }}>{Object.entries(QUICK_LANGS).map(([code,name]) => <option key={code} value={code}>{name}</option>)}</select></label><button type="button" className="icon-action" data-sound-managed="true" aria-label="Swap languages" onClick={() => { requestId.current += 1; setLoading(false); setSource(target); setTarget(source); if (result) setText(result); setResult(""); play("language-swap"); }}><ArrowRight aria-hidden="true" /></button><label><span className="sr-only">Target language</span><select value={target} aria-label="Target language" onChange={(e) => { requestId.current += 1; setLoading(false); setTarget(e.target.value); setResult(""); }}>{quickTargets(source).map((code) => <option key={code} value={code}>{QUICK_LANGS[code]}</option>)}</select></label></div>
    <textarea value={text} dir={source === "ar" ? "rtl" : "auto"} lang={source} maxLength={5000} onChange={(e) => { requestId.current += 1; setLoading(false); setText(e.target.value); setResult(""); setError(""); setPasteError(""); }} placeholder="Enter a short text…" rows={3} aria-label="Text to translate" />
    <div className="dashboard-tool-actions"><span className="count-meta">{text.length} / 5000</span><div className="dashboard-editor-actions"><button type="button" className="btn btn-ghost btn-sm" data-sound-managed="true" onClick={paste}><span className="btn-content"><ClipboardPaste aria-hidden="true" /> Paste</span></button><button type="button" className="btn btn-ghost btn-sm" data-sound-managed="true" disabled={!text && !result} onClick={() => { requestId.current += 1; setLoading(false); setText(""); setResult(""); setError(""); setPasteError(""); play("clear"); }}><span className="btn-content"><Trash2 aria-hidden="true" /> Clear</span></button></div><AnimatedButton type="submit" variant="primary" icon={Languages} loading={loading} disabled={!text.trim()}>{loading ? "Translating…" : "Translate"}</AnimatedButton></div></form>
    {pasteError && <p className="inline-error" role="alert">{pasteError}</p>}
    {error && <p className="inline-error" role="alert">{error}</p>}{result && <div className="dashboard-result" lang={target} dir={target === "ar" ? "rtl" : "auto"} aria-live="polite"><p>{result}</p><button type="button" className="icon-action" data-sound-managed="true" onClick={copy} aria-label={copied ? "Copied translation" : "Copy translation"}>{copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}</button></div>}
    <Link className="text-link" to="/translator" onClick={openFull}>Open full Translator <ArrowUpRight aria-hidden="true" /></Link>
  </section>;
}

function QuickPrompt() {
  const [idea, setIdea] = useState(""); const [result, setResult] = useState(""); const [loading, setLoading] = useState(false); const [error, setError] = useState(""); const requestId = useRef(0);
  const { play } = useSounds();
  async function run(event) { event.preventDefault(); if (!idea.trim() || loading) return; const version = ++requestId.current; setLoading(true); setError(""); try { const response = await generatePrompt({ idea, detail_level: "detailed" }); if (requestId.current === version) { setResult(response.prompt); play("ai-success"); } } catch (err) { if (requestId.current === version) { setError(err.message || "Prompt generation is unavailable."); play("error"); } } finally { if (requestId.current === version) setLoading(false); } }
  function openFull() { try { sessionStorage.setItem("ea:prompt-draft", JSON.stringify({ idea, result })); } catch {} }
  return <section className="dashboard-tool glass-card dashboard-tool--prompt" aria-labelledby="quick-prompt-heading"><div className="section-heading section-heading--compact"><div><span className="section-kicker">AI writing</span><h2 id="quick-prompt-heading">Quick prompt</h2></div><Sparkles aria-hidden="true" /></div><form onSubmit={run}><label className="sr-only" htmlFor="dashboard-prompt-idea">Your idea</label><textarea id="dashboard-prompt-idea" value={idea} maxLength={5000} onChange={(e) => { requestId.current += 1; setLoading(false); setIdea(e.target.value); setResult(""); setError(""); }} placeholder="What do you want help creating?" rows={3} /><div className="dashboard-tool-actions"><span className="count-meta">Uses your configured AI provider</span><AnimatedButton type="submit" variant="primary" icon={Sparkles} loading={loading} disabled={!idea.trim()}>{loading ? "Generating…" : "Generate prompt"}</AnimatedButton></div></form>{error && <p className="inline-error" role="alert">{error}</p>}{result && <div className="dashboard-result dashboard-prompt-result" aria-live="polite"><PromptResult text={result} /><CopyButton text={result} /></div>}<Link className="text-link" to="/prompt-generator" onClick={openFull}>Open Prompt Engineering <ArrowUpRight aria-hidden="true" /></Link></section>;
}
