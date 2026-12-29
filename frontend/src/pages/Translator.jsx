import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, ClipboardPaste, Languages, RotateCcw, Trash2 } from "lucide-react";
import { translateText } from "../api/translator";
import AnimatedButton from "../components/AnimatedButton";
import CopyButton from "../components/CopyButton";
import ErrorBanner from "../components/ErrorBanner";
import GlassDropdown from "../components/glass/GlassDropdown";
import { GlassSegmented } from "../components/glass/GlassControls";
import ProductEmptyState from "../components/hero/ProductEmptyState";
import { useSounds } from "../context/SoundContext";

const LANGS = { en: "English", ml: "Malayalam", hi: "Hindi", ta: "Tamil", ar: "Arabic" };
const SOURCE_CODES = Object.keys(LANGS);
const LANGUAGE_SWAP_MS = 460;
const OUTPUT_FORMATS = [
  { value: "structured", label: "Structured" },
  { value: "paragraph", label: "Paragraph" },
  { value: "bullets", label: "Bullet points" },
];

function targetCodes(source) { return source === "en" ? ["ml", "hi", "ta", "ar"] : ["en"]; }
function wordCount(text) { return text.trim() ? text.trim().split(/\s+/u).length : 0; }
function rtl(code) { return code === "ar"; }
function presentTranslation(text, format) {
  if (format === "structured" || !text) return text;
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  if (format === "paragraph") return lines.map((line) => line.trim()).filter(Boolean).join("\n\n");
  return lines.map((line) => line.trim()).filter(Boolean).map((line) => `• ${line}`).join("\n");
}

export default function Translator() {
  const [source, setSource] = useState("en");
  const [target, setTarget] = useState("ml");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [format, setFormat] = useState("structured");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSwapping, setIsSwapping] = useState(false);
  const [undoText, setUndoText] = useState(null);
  const requestId = useRef(0);
  const requestController = useRef(null);
  const swapTimer = useRef(null);
  const { play } = useSounds();
  const sourceOptions = SOURCE_CODES.map((code) => ({ value: code, label: LANGS[code] }));
  const targetOptions = targetCodes(source).map((code) => ({ value: code, label: LANGS[code] }));
  const displayOutput = presentTranslation(output, format);

  function cancelRequest() {
    requestId.current += 1;
    requestController.current?.abort();
    requestController.current = null;
    setLoading(false);
  }

  useEffect(() => {
    try {
      const draft = JSON.parse(sessionStorage.getItem("ea:translator-draft") || "null");
      if (draft && typeof draft === "object") {
        if (typeof draft.text === "string") setInput(draft.text.slice(0, 5000));
        const draftSource = LANGS[draft.source] ? draft.source : "en";
        const draftTarget = targetCodes(draftSource).includes(draft.target) ? draft.target : (draftSource === "en" ? "ml" : "en");
        setSource(draftSource); setTarget(draftTarget);
        sessionStorage.removeItem("ea:translator-draft");
      }
    } catch { /* A stale or unavailable tab draft does not affect the editor. */ }
    return () => {
      requestId.current += 1;
      requestController.current?.abort();
      window.clearTimeout(swapTimer.current);
    };
  }, []);

  async function handleTranslate(event) {
    event?.preventDefault();
    if (!input.trim() || loading || isSwapping) return;
    requestController.current?.abort();
    const controller = new AbortController();
    requestController.current = controller;
    const current = ++requestId.current;
    setLoading(true); setError("");
    try {
      const response = await translateText(input, source, target, controller.signal);
      if (requestId.current === current && !controller.signal.aborted) { setOutput(response.translation); play("translation-success"); }
    } catch (err) {
      if (requestId.current === current && !controller.signal.aborted) { setError(err.message || "Translation is unavailable."); play("error"); }
    } finally {
      if (requestId.current === current) { requestController.current = null; setLoading(false); }
    }
  }

  function handleSwap() {
    if (isSwapping) return;
    cancelRequest();
    setError(""); setIsSwapping(true); play("language-swap");
    const reduced = document.documentElement.dataset.motion === "off" || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const finish = () => {
      setSource(target); setTarget(source);
      if (output) setInput(output);
      setOutput(""); setIsSwapping(false); swapTimer.current = null;
    };
    if (reduced) finish(); else swapTimer.current = window.setTimeout(finish, LANGUAGE_SWAP_MS);
  }

  async function handlePaste() {
    setError("");
    try {
      const pasted = await navigator.clipboard.readText();
      if (input && !window.confirm("Replace the text currently in the source editor with clipboard text?")) return;
      cancelRequest();
      setInput(pasted.slice(0, 5000)); setOutput(""); setUndoText(null); play("paste");
    } catch { setError("Clipboard access was denied or is unavailable. You can paste with your keyboard."); play("error"); }
  }

  function handleClear() {
    if (!input && !output) return;
    cancelRequest();
    setUndoText({ input, output }); setInput(""); setOutput(""); setError(""); play("clear");
  }

  function changeSource(next) {
    cancelRequest();
    setSource(next);
    if (!targetCodes(next).includes(target)) setTarget(next === "en" ? "ml" : "en");
    setOutput(""); setError("");
  }

  return (
    <div className="translator-page translator-workspace">
      <div className="page-header translator-workspace-header"><div><div className="page-eyebrow">Language tools</div><h1>Translator</h1><p>Translate between English and four supported languages. Review provider output for context and accuracy before sharing.</p></div></div>
      <ErrorBanner message={error} />
      <div className={`translator-language-bar glass-surface${isSwapping ? " is-swapping" : ""}`} aria-label="Translation languages">
        <span className="translator-swap-highlight" aria-hidden="true" />
        {isSwapping && <><span className="swap-travel-label swap-travel-label--source">{LANGS[source]}</span><span className="swap-travel-label swap-travel-label--target">{LANGS[target]}</span></>}
        <GlassDropdown label="From" options={sourceOptions} value={source} onChange={changeSource} disabled={isSwapping} />
        <button type="button" className="translator-swap" data-sound-managed="true" onClick={handleSwap} disabled={isSwapping} aria-label="Swap source and target languages"><ArrowLeftRight aria-hidden="true" /></button>
        <GlassDropdown label="To" options={targetOptions} value={target} onChange={(next) => { cancelRequest(); setTarget(next); setOutput(""); setError(""); }} disabled={isSwapping} />
      </div>
      <form onSubmit={handleTranslate}>
        <div className="translator-editors">
          <section className={`translator-editor card${isSwapping ? " translator-editor--swapping" : ""}`} aria-labelledby="source-editor-heading">
            <div className="translator-editor-heading"><h2 id="source-editor-heading">{LANGS[source]}</h2><span>{wordCount(input)} words · {input.length}/5000 characters</span></div>
            <label className="sr-only" htmlFor="translation-source">Text to translate</label>
            <textarea id="translation-source" dir={rtl(source) ? "rtl" : "auto"} lang={source} value={input} maxLength={5000} onChange={(event) => { cancelRequest(); setInput(event.target.value); setOutput(""); setError(""); setUndoText(null); }} placeholder="Type, paste or drop text here…" />
            <div className="editor-toolbar"><button type="button" className="tool-action" data-sound-managed="true" onClick={handlePaste}><ClipboardPaste aria-hidden="true" /> Paste</button><span /><button type="button" className="tool-action" data-sound-managed="true" onClick={handleClear} disabled={!input && !output}><Trash2 aria-hidden="true" /> Clear</button>{undoText !== null && <button type="button" className="tool-action" onClick={() => { setInput(undoText.input); setOutput(undoText.output); setUndoText(null); }}><RotateCcw aria-hidden="true" /> Undo</button>}</div>
          </section>
          <section className="translator-editor card" aria-labelledby="target-editor-heading">
            <div className="translator-editor-heading"><h2 id="target-editor-heading">{LANGS[target]}</h2><span>{wordCount(displayOutput)} words · {displayOutput.length} characters</span></div>
            <div className="translator-output" dir={rtl(target) ? "rtl" : "auto"} lang={target} aria-live="polite" aria-busy={loading}>
              {loading ? <div className="translator-loading"><span className="spinner" /> Translating…</div> : displayOutput ? <p>{displayOutput}</p> : <ProductEmptyState kind="translation" title="Your translation will appear here" description="Enter text on the left and choose Translate to get a result from the configured provider." />}
            </div>
            <div className="translator-result-controls"><GlassSegmented options={OUTPUT_FORMATS} value={format} onChange={setFormat} label="Translation display format" /><CopyButton text={displayOutput} /></div>
          </section>
        </div>
        <div className="translator-actions"><span className="count-meta">Text is sent to the configured translation provider when you choose Translate.</span><AnimatedButton type="submit" variant="primary" icon={Languages} loading={loading} disabled={loading || isSwapping || !input.trim()}>Translate</AnimatedButton></div>
      </form>
    </div>
  );
}
