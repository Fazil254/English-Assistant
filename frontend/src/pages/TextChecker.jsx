import { useEffect, useRef, useState } from "react";
import { Check, CheckCircle2, ClipboardPaste, RotateCcw, Sparkles, SpellCheck2, Trash2, Undo2 } from "lucide-react";
import { checkSpelling, ignoreWord } from "../api/spellchecker";
import { checkGrammar } from "../api/grammar";
import AnimatedButton from "../components/AnimatedButton";
import CopyButton from "../components/CopyButton";
import ErrorBanner from "../components/ErrorBanner";
import CharCount from "../components/CharCount";
import { GlassSegmented } from "../components/glass/GlassControls";
import ProductEmptyState from "../components/hero/ProductEmptyState";
import { useSounds } from "../context/SoundContext";

const CHECK_MODES = [
  { value: "spelling", label: "Fix Spelling" },
  { value: "grammar", label: "Fix Grammar" },
  { value: "both", label: "Check All" },
];

function swapOnce(text, find, replacement) {
  const idx = text.indexOf(find);
  if (idx === -1) return text;
  return text.slice(0, idx) + replacement + text.slice(idx + find.length);
}

function escapeRegExp(value) { return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

function HighlightedText({ text, terms = [] }) {
  const unique = [...new Set(terms.filter(Boolean))].sort((a, b) => b.length - a.length);
  if (!unique.length || !text) return text;
  const pattern = new RegExp(`(${unique.map(escapeRegExp).join("|")})`, "giu");
  const selected = new Set(unique.map((term) => term.toLocaleLowerCase()));
  return text.split(pattern).map((part, index) => selected.has(part.toLocaleLowerCase())
    ? <mark key={`${index}-${part}`} className="checker-text-highlight">{part}</mark>
    : part);
}

export default function TextChecker() {
  const [text, setText] = useState("");
  const [originalText, setOriginalText] = useState("");
  const [rows, setRows] = useState([]);
  const [checkMode, setCheckMode] = useState("both");
  const [loadingType, setLoadingType] = useState(null);
  const [error, setError] = useState("");
  const [checked, setChecked] = useState(false);
  const [checkedCount, setCheckedCount] = useState(0);
  const [nextId, setNextId] = useState(1);
  const [undoText, setUndoText] = useState(null);
  const requestVersion = useRef(0);
  const requestController = useRef(null);
  const { play } = useSounds();

  const activeCount = rows.filter((row) => row.status === "active").length;
  const visibleRows = rows.filter((row) => row.status !== "ignored");
  const changeTerms = rows.flatMap((row) => [row.before, row.after]);
  const serviceUnavailable = /unavailable|could not reach|timed out|unable to complete the request/i.test(error);

  function cancelPending() {
    requestVersion.current += 1;
    requestController.current?.abort();
    requestController.current = null;
    setLoadingType(null);
  }

  useEffect(() => () => {
    requestVersion.current += 1;
    requestController.current?.abort();
  }, []);

  async function runCheck(type = checkMode) {
    const original = text;
    if (!original.trim() || loadingType) return;
    requestController.current?.abort();
    const controller = new AbortController();
    requestController.current = controller;
    const version = ++requestVersion.current;
    setLoadingType(type); setError(""); setChecked(false); setCheckedCount(0);
    try {
      let corrected = original;
      const newRows = [];
      if (type === "spelling" || type === "both") {
        const result = await checkSpelling(corrected, controller.signal);
        corrected = result.corrected;
        result.errors.forEach((entry) => newRows.push({ type: "spelling", before: entry.word, after: entry.correction, suggestions: Array.isArray(entry.suggestions) ? entry.suggestions : [] }));
      }
      if (type === "grammar" || type === "both") {
        const result = await checkGrammar(corrected, controller.signal);
        corrected = result.corrected;
        result.errors.forEach((entry) => newRows.push({ type: "grammar", before: entry.original, after: entry.correction, explanation: entry.explanation }));
      }
      if (requestVersion.current !== version || controller.signal.aborted) return;
      setOriginalText(original); setUndoText(original); setText(corrected); setChecked(true);
      const assigned = newRows.map((row, index) => ({ ...row, id: nextId + index, status: "active" }));
      setCheckedCount(assigned.length);
      setNextId((id) => id + assigned.length);
      setRows((previous) => [...previous.filter((row) => type !== "both" && row.type !== type), ...assigned]);
      play("correction-success");
    } catch (err) {
      if (requestVersion.current === version && !controller.signal.aborted) {
        setError(err.message || "The text check could not be completed.");
        play("error");
      }
    } finally {
      if (requestVersion.current === version) { requestController.current = null; setLoadingType(null); }
    }
  }

  function acceptCorrection(row) {
    setRows((previous) => previous.map((item) => item.id === row.id ? { ...item, status: "accepted" } : item));
  }

  function chooseSuggestion(row, suggestion) {
    if (!suggestion || suggestion === row.after) return;
    setText((previous) => swapOnce(previous, row.after, suggestion));
    setRows((previous) => previous.map((item) => item.id === row.id ? { ...item, after: suggestion, status: "active" } : item));
  }

  async function handleIgnore(row) {
    setRows((previous) => previous.map((item) => item.id === row.id ? { ...item, status: "ignoring" } : item));
    setText((previous) => swapOnce(previous, row.after, row.before));
    if (row.type === "spelling") {
      try {
        await ignoreWord(row.before);
      } catch (err) {
        setError(`The correction was reverted, but the ignored-word preference could not be saved: ${err.message}`);
        play("error");
      }
    }
    setRows((previous) => previous.map((item) => item.id === row.id ? { ...item, status: "ignored" } : item));
  }

  function handleClear() {
    if (!text && !rows.length) return;
    setUndoText(text); setText(""); setOriginalText(""); setRows([]); setError(""); setChecked(false); setCheckedCount(0);
    cancelPending(); play("clear");
  }

  async function handlePaste() {
    setError("");
    try {
      const value = await navigator.clipboard.readText();
      if (text && !window.confirm("Replace the text currently in the checker with clipboard text?")) return;
      cancelPending(); setText(value.slice(0, 5000)); setOriginalText(""); setRows([]); setUndoText(null); setChecked(false); setCheckedCount(0); play("paste");
    } catch { setError("Clipboard access was denied or is unavailable. You can paste with your keyboard."); play("error"); }
  }

  function restoreUndo() {
    if (undoText === null) return;
    cancelPending(); setText(undoText); setOriginalText(""); setRows([]); setChecked(false); setCheckedCount(0); setUndoText(null);
  }

  return (
    <div className="text-checker-workspace">
      <header className="page-header text-checker-header">
        <div className="page-eyebrow">Writing tools</div>
        <h1>Text Checker</h1>
        <p>Review spelling and grammar suggestions, then keep or ignore each change.</p>
      </header>

      <ErrorBanner message={error} />

      <section className="card checker-editor-card" aria-labelledby="checker-input-heading">
        <div className="checker-workspace-toolbar">
          <div><span className="section-kicker">Your draft</span><h2 id="checker-input-heading">Text to check</h2></div>
          <span className="checker-character-count"><CharCount text={text} /><span>{text.length}/5000</span></span>
        </div>
        <label className="sr-only" htmlFor="checker-text">Text to check for spelling and grammar</label>
        <textarea id="checker-text" className="checker-workspace-editor" value={text} maxLength={5000} lang="en" dir="auto" onChange={(event) => { cancelPending(); setText(event.target.value); setRows([]); setOriginalText(""); setUndoText(null); setChecked(false); setCheckedCount(0); setError(""); }} placeholder="Type or paste your text here…" />
        <div className="checker-editor-footer">
          <div className="editor-toolbar checker-edit-toolbar">
            <button type="button" className="tool-action" data-sound-managed="true" onClick={handlePaste}><ClipboardPaste aria-hidden="true" /> Paste</button>
            <span />
            <CopyButton text={text} />
            <button type="button" className="tool-action" data-sound-managed="true" onClick={handleClear} disabled={!text && !rows.length}><Trash2 aria-hidden="true" /> Clear</button>
            {undoText !== null && <button type="button" className="tool-action" onClick={restoreUndo}><RotateCcw aria-hidden="true" /> Undo</button>}
          </div>
        </div>
        <div className="checker-run-row">
          <GlassSegmented options={CHECK_MODES} value={checkMode} onChange={setCheckMode} label="Choose correction check" />
          <AnimatedButton variant="primary" icon={loadingType ? undefined : (checkMode === "spelling" ? SpellCheck2 : checkMode === "grammar" ? CheckCircle2 : Sparkles)} loading={loadingType !== null} disabled={!text.trim() || loadingType !== null} onClick={() => runCheck()}>
            {loadingType ? (loadingType === "spelling" ? "Checking spelling…" : loadingType === "grammar" ? "Checking grammar…" : "Checking text…") : "Run check"}
          </AnimatedButton>
        </div>
      </section>

      {checked && <p className="checker-completion-status" role="status"><CheckCircle2 aria-hidden="true" /> Check complete. {checkedCount ? `${checkedCount} suggestion${checkedCount === 1 ? "" : "s"} returned.` : "No changes were returned."}</p>}

      {originalText && checked && <section className="checker-comparison" aria-labelledby="checker-comparison-heading" aria-live="polite">
        <div className="checker-section-heading"><div><span className="section-kicker">Review changes</span><h2 id="checker-comparison-heading">Original and corrected text</h2></div><span className="issue-chip">{rows.length} suggestion{rows.length === 1 ? "" : "s"}</span></div>
        <div className="checker-comparison-grid">
          <article className="card checker-comparison-card"><div><h3>Original</h3><CopyButton text={originalText} /></div><p>{<HighlightedText text={originalText} terms={rows.map((row) => row.before)} />}</p></article>
          <article className="card checker-comparison-card checker-comparison-card--corrected"><div><h3>Current text</h3><CopyButton text={text} /></div><p>{<HighlightedText text={text} terms={rows.filter((row) => row.status !== "ignored").map((row) => row.after)} />}</p></article>
        </div>
      </section>}

      <section className="checker-suggestions-section" aria-labelledby="checker-suggestions-heading">
        <div className="checker-section-heading"><div><span className="section-kicker">Correction review</span><h2 id="checker-suggestions-heading">Suggestions</h2></div>{activeCount > 0 && <span className="issue-chip">{activeCount} to review</span>}</div>
        {serviceUnavailable ? <div className="card checker-empty-card"><ProductEmptyState kind="service" title="Correction service unavailable" description={error} /></div>
          : visibleRows.length === 0 ? <div className="card checker-empty-card"><ProductEmptyState kind="correction" title={checked ? "No corrections suggested" : "No suggestions yet"} description={checked ? "The configured checker returned no changes for this text." : "Add text above and run a spelling, grammar, or combined check."} /></div>
            : <div className="checker-suggestion-list">{visibleRows.map((row) => <article key={row.id} className={`card checker-suggestion-card checker-suggestion-card--${row.status}`}>
              <div className="checker-suggestion-main"><span className={`type-chip type-${row.type}`}>{row.type === "spelling" ? "Spelling" : "Grammar"}</span><div className="checker-change-pair"><span className="checker-change-before">{row.before}</span><span aria-hidden="true">→</span><strong className="checker-change-after">{row.after}</strong></div>{row.explanation && <p>{row.explanation}</p>}{row.type === "spelling" && row.suggestions?.length > 0 && <div className="checker-alternatives"><span>Provider suggestions</span>{row.suggestions.map((suggestion, index) => <button key={`${row.id}-${index}-${suggestion}`} type="button" className={suggestion === row.after ? "is-current" : ""} aria-label={`Use spelling suggestion ${suggestion}`} aria-pressed={suggestion === row.after} onClick={() => chooseSuggestion(row, suggestion)}>{suggestion}</button>)}</div>}</div>
              <div className="checker-suggestion-actions">{row.status === "accepted" ? <span className="checker-accepted"><Check aria-hidden="true" /> Accepted</span> : row.status === "ignoring" ? <span className="count-meta">Reverting…</span> : <><button type="button" className="btn btn-secondary btn-sm" onClick={() => acceptCorrection(row)}><span className="btn-content"><Check aria-hidden="true" /> Accept</span></button><button type="button" className="btn btn-ghost btn-sm" onClick={() => handleIgnore(row)} disabled={row.status === "ignoring"}><span className="btn-content"><Undo2 aria-hidden="true" /> Ignore</span></button></>}</div>
            </article>)}</div>}
        {rows.some((row) => row.type === "spelling" && row.status === "ignored") && <p className="checker-ignored-note"><Sparkles size={14} aria-hidden="true" /> Ignored spelling words are saved for future checks and can be managed in Settings.</p>}
      </section>
    </div>
  );
}
