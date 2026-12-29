import { useEffect, useRef, useState } from "react";
import { ArrowDownToLine, ClipboardPaste, Maximize2, RefreshCcw, Sparkles, Trash2, Wand } from "lucide-react";
import { generatePrompt, improvePrompt } from "../api/promptGenerator";
import AnimatedButton from "../components/AnimatedButton";
import CopyButton from "../components/CopyButton";
import ErrorBanner from "../components/ErrorBanner";
import GlassDropdown from "../components/glass/GlassDropdown";
import { GlassSegmented } from "../components/glass/GlassControls";
import ProductEmptyState from "../components/hero/ProductEmptyState";
import PromptResult, { promptTextForFormat } from "../components/PromptResult";
import { useSounds } from "../context/SoundContext";

const templates = {
  Coding: { idea: "Help me build a small, maintainable software feature.", purpose: "Software development", technology: "", style: "Practical and clear", requirements: "Explain assumptions and include verification steps." },
  Website: { idea: "Plan and create a responsive website for my project.", purpose: "Website development", technology: "React", style: "Professional, accessible and responsive", requirements: "Include page structure, interactions, and validation steps." },
  Communication: { idea: "Help me write a clear professional message about…", purpose: "Professional communication", technology: "", style: "Warm and concise", requirements: "Preserve the facts and avoid adding unsupported details." },
  Email: { idea: "Draft an email to…", purpose: "Email", technology: "", style: "Polite and direct", requirements: "Include a useful subject line and a clear next step." },
  Application: { idea: "Help tailor my job application for…", purpose: "Job application", technology: "", style: "Specific, truthful and professional", requirements: "Do not invent experience or qualifications." },
  Learning: { idea: "Teach me about…", purpose: "Learning", technology: "", style: "Clear and encouraging", requirements: "Use examples and check understanding." },
  Research: { idea: "Help me research…", purpose: "Research", technology: "", style: "Evidence focused", requirements: "Separate known facts, sources and open questions." },
  Productivity: { idea: "Help me plan…", purpose: "General productivity", technology: "", style: "Focused and practical", requirements: "Give manageable steps and realistic priorities." },
};

const MODE_OPTIONS = [
  { value: "generate", label: "Generate Prompt" },
  { value: "improve", label: "Improve Prompt" },
];
const FORMAT_OPTIONS = [
  { value: "structured", label: "Structured" },
  { value: "paragraph", label: "Paragraph" },
  { value: "bullets", label: "Bullet Points" },
];
const TEMPLATE_OPTIONS = [{ value: "", label: "Choose a template…" }, ...Object.keys(templates).map((name) => ({ value: name, label: name }))];
const DETAIL_OPTIONS = [{ value: "brief", label: "Brief" }, { value: "detailed", label: "Detailed" }];

export default function PromptGenerator() {
  const [mode, setMode] = useState("generate");
  const [idea, setIdea] = useState("");
  const [purpose, setPurpose] = useState("");
  const [technology, setTechnology] = useState("");
  const [style, setStyle] = useState("");
  const [requirements, setRequirements] = useState("");
  const [detailLevel, setDetailLevel] = useState("detailed");
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [existingPrompt, setExistingPrompt] = useState("");
  const [comparisonOriginal, setComparisonOriginal] = useState(null);
  const [resultMode, setResultMode] = useState(null);
  const [changes, setChanges] = useState("");
  const [output, setOutput] = useState("");
  const [format, setFormat] = useState("structured");
  const [editing, setEditing] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState("");
  const requestVersion = useRef(0);
  const requestController = useRef(null);
  const { play } = useSounds();
  const serviceUnavailable = /unavailable|could not reach|timed out|unable to complete the request|not running/i.test(error);
  const hasClearable = Boolean(idea || purpose || technology || style || requirements || existingPrompt || output || changes || error);

  function cancelPending() {
    requestVersion.current += 1;
    requestController.current?.abort();
    requestController.current = null;
    setLoading(false);
  }

  function resetResult() {
    setOutput(""); setChanges(""); setComparisonOriginal(null); setResultMode(null); setEditing(false); setExpanded(false); setCompleted(false);
  }

  useEffect(() => {
    try {
      const draft = JSON.parse(sessionStorage.getItem("ea:prompt-draft") || "null");
      if (draft && typeof draft === "object") {
        if (typeof draft.idea === "string") setIdea(draft.idea.slice(0, 5000));
        if (typeof draft.result === "string") { setOutput(draft.result.slice(0, 20000)); setResultMode("generate"); setCompleted(Boolean(draft.result)); }
        sessionStorage.removeItem("ea:prompt-draft");
      }
    } catch { /* Ignore stale session data. */ }
    return () => {
      requestVersion.current += 1;
      requestController.current?.abort();
    };
  }, []);

  async function runRequest(requestMode) {
    if (loading) return;
    const promptToImprove = existingPrompt;
    const ideaToGenerate = idea;
    if (requestMode === "generate" && !ideaToGenerate.trim()) return;
    if (requestMode === "improve" && !promptToImprove.trim()) return;
    requestController.current?.abort();
    const controller = new AbortController();
    requestController.current = controller;
    const version = ++requestVersion.current;
    setLoading(true); setError(""); setCompleted(false); setOutput(""); setChanges(""); setEditing(false);
    setComparisonOriginal(requestMode === "improve" ? promptToImprove : null);
    try {
      const result = requestMode === "generate"
        ? await generatePrompt({ idea: ideaToGenerate, purpose, technology, style, requirements, detail_level: detailLevel }, controller.signal)
        : await improvePrompt(promptToImprove, controller.signal);
      if (requestVersion.current !== version || controller.signal.aborted) return;
      const responseText = requestMode === "generate" ? result.prompt : result.improved;
      if (typeof responseText !== "string" || !responseText.trim()) throw new Error("The AI returned an incomplete prompt. Please try again.");
      setOutput(responseText); setChanges(requestMode === "improve" && typeof result.changes === "string" ? result.changes : "");
      setResultMode(requestMode); setCompleted(true); play("ai-success");
    } catch (err) {
      if (requestVersion.current === version && !controller.signal.aborted) { setError(err.message || "The AI service could not complete this request."); play("error"); }
    } finally {
      if (requestVersion.current === version) { requestController.current = null; setLoading(false); }
    }
  }

  function changeMode(next) {
    if (next === mode) return;
    cancelPending(); setMode(next); setError("");
  }

  function handleClear() {
    if (!idea && !purpose && !technology && !style && !requirements && !existingPrompt && !output && !changes && !error) return;
    cancelPending(); setIdea(""); setPurpose(""); setTechnology(""); setStyle(""); setRequirements(""); setExistingPrompt(""); setError(""); resetResult(); play("clear");
  }

  async function handlePaste(target) {
    setError("");
    const current = target === "idea" ? idea : existingPrompt;
    try {
      const pasted = await navigator.clipboard.readText();
      if (current && !window.confirm("Replace the text in this prompt editor with clipboard text?")) return;
      cancelPending();
      if (target === "idea") setIdea(pasted.slice(0, 5000)); else setExistingPrompt(pasted.slice(0, 5000));
      resetResult(); play("paste");
    } catch { setError("Clipboard access was denied or is unavailable. You can paste with your keyboard."); play("error"); }
  }

  function download() {
    if (!output) return;
    const blob = new Blob([promptTextForFormat(output, format)], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob); const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "english-assistant-prompt.txt"; anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    play("download");
  }

  function useTemplate(name) {
    const template = templates[name];
    if (!template) return;
    cancelPending(); setIdea(template.idea); setPurpose(template.purpose); setTechnology(template.technology); setStyle(template.style); setRequirements(template.requirements); setAdvancedOpen(true); setError(""); resetResult();
  }

  function editIdea(value) { cancelPending(); setIdea(value); setError(""); resetResult(); }
  function editExistingPrompt(value) { cancelPending(); setExistingPrompt(value); setError(""); resetResult(); }

  function startImprovingCurrentResult() {
    cancelPending(); setExistingPrompt(output); setMode("improve"); setError(""); resetResult();
  }

  return <div className="prompt-workspace prompt-engineering-workspace">
    <header className="page-header prompt-workspace-header"><div className="page-eyebrow">AI tools</div><h1>Prompt engineering</h1><p>Turn an idea into a useful prompt, or refine a prompt while keeping your intent and constraints intact.</p></header>
    <ErrorBanner message={error} />
    <section className="prompt-workspace-input" aria-label={mode === "generate" ? "Generate a prompt" : "Improve a prompt"}>
      <GlassSegmented options={MODE_OPTIONS} value={mode} onChange={changeMode} label="Prompt mode" />
      <div className="card prompt-input-card">
        {mode === "generate" ? <>
          <div className="prompt-input-topline"><div><span className="section-kicker">Build a new prompt</span><h2>Start with your idea</h2></div><span className="prompt-count">{idea.length}/5000</span></div>
          <div className="prompt-template-field"><GlassDropdown label="Start from a template" options={TEMPLATE_OPTIONS} value="" onChange={useTemplate} /></div>
          <label className="field-label" htmlFor="prompt-idea">Your idea</label>
          <textarea className="prompt-primary-editor" id="prompt-idea" value={idea} maxLength={5000} onChange={(event) => editIdea(event.target.value)} placeholder="What do you want help creating?" />
          <button type="button" className="prompt-advanced-toggle" aria-expanded={advancedOpen} onClick={() => setAdvancedOpen((open) => !open)}>{advancedOpen ? "Hide" : "Show"} optional details</button>
          {advancedOpen && <div className="prompt-advanced-grid">
            <label><span className="field-label">Purpose</span><input value={purpose} maxLength={5000} onChange={(event) => { cancelPending(); setPurpose(event.target.value); resetResult(); }} placeholder="Website, email, learning…" /></label>
            <label><span className="field-label">Technology</span><input value={technology} maxLength={5000} onChange={(event) => { cancelPending(); setTechnology(event.target.value); resetResult(); }} placeholder="React, Django…" /></label>
            <label><span className="field-label">Style</span><input value={style} maxLength={5000} onChange={(event) => { cancelPending(); setStyle(event.target.value); resetResult(); }} placeholder="Clear, formal, warm…" /></label>
            <label><span className="field-label">Requirements</span><input value={requirements} maxLength={5000} onChange={(event) => { cancelPending(); setRequirements(event.target.value); resetResult(); }} placeholder="Important details to include…" /></label>
            <div className="prompt-detail-control"><GlassDropdown label="Detail level" options={DETAIL_OPTIONS} value={detailLevel} onChange={(value) => { cancelPending(); setDetailLevel(value); resetResult(); }} /></div>
          </div>}
          <div className="prompt-editor-actions"><div className="editor-toolbar prompt-input-toolbar"><button type="button" className="tool-action" data-sound-managed="true" onClick={() => handlePaste("idea")}><ClipboardPaste aria-hidden="true" /> Paste</button><span /><button type="button" className="tool-action" data-sound-managed="true" onClick={handleClear} disabled={!hasClearable}><Trash2 aria-hidden="true" /> Clear</button></div><AnimatedButton variant="primary" icon={Sparkles} loading={loading} disabled={!idea.trim() || loading} onClick={() => runRequest("generate")}>Generate prompt</AnimatedButton></div>
        </> : <>
          <div className="prompt-input-topline"><div><span className="section-kicker">Improve a draft</span><h2>Keep the intent. Clarify the instructions.</h2></div><span className="prompt-count">{existingPrompt.length}/5000</span></div>
          <label className="field-label" htmlFor="existing-prompt">Existing prompt</label>
          <textarea className="prompt-primary-editor prompt-improve-editor" id="existing-prompt" value={existingPrompt} maxLength={5000} onChange={(event) => editExistingPrompt(event.target.value)} placeholder="Paste the prompt you want to improve…" />
          <div className="prompt-editor-actions"><div className="editor-toolbar prompt-input-toolbar"><button type="button" className="tool-action" data-sound-managed="true" onClick={() => handlePaste("existing")}><ClipboardPaste aria-hidden="true" /> Paste</button><span /><button type="button" className="tool-action" data-sound-managed="true" onClick={handleClear} disabled={!hasClearable}><Trash2 aria-hidden="true" /> Clear</button></div><AnimatedButton variant="primary" icon={Wand} loading={loading} disabled={!existingPrompt.trim() || loading} onClick={() => runRequest("improve")}>Improve prompt</AnimatedButton></div>
        </>}
      </div>
    </section>

    <section className={`card prompt-result-card prompt-workspace-result${expanded ? " prompt-result-card--expanded" : ""}`} aria-labelledby="prompt-result-heading">
      <div className="prompt-result-heading"><div><span className="section-kicker">Output</span><h2 id="prompt-result-heading">{resultMode === "improve" ? "Improved prompt" : "Prompt result"}</h2></div>{output && <div className="prompt-result-toolbar"><button type="button" className="icon-action" data-sound-managed="true" onClick={() => setExpanded((value) => !value)} aria-label={expanded ? "Collapse result" : "Expand result"} title={expanded ? "Collapse" : "Expand"}><Maximize2 aria-hidden="true" /></button><button type="button" className="icon-action" data-sound-managed="true" onClick={download} aria-label="Download prompt as text" title="Download text file"><ArrowDownToLine aria-hidden="true" /></button></div>}</div>
      {output && <div className="prompt-format-control"><GlassSegmented options={FORMAT_OPTIONS} value={format} onChange={setFormat} label="Prompt output format" /></div>}
      {loading ? <div className="prompt-workspace-loading" role="status" aria-live="polite"><span className="spinner" /> {mode === "generate" ? "Generating a prompt…" : "Improving your prompt…"}</div>
        : error && serviceUnavailable ? <ProductEmptyState kind="service" title="AI service unavailable" description={error} />
          : !output ? <ProductEmptyState kind="prompt" title={completed ? "No prompt returned" : mode === "generate" ? "Your prompt will appear here" : "Your improved prompt will appear here"} description={completed ? "The provider completed the request without returning prompt text." : "Run a real generation or improvement request to see the formatted result."} />
            : <>
              {comparisonOriginal !== null && <div className="prompt-comparison" aria-label="Original and improved prompt comparison"><div><span>Original</span><p>{comparisonOriginal}</p></div><div><span>Improved</span><p>{promptTextForFormat(output, format)}</p></div></div>}
              {editing ? <textarea className="prompt-edit-area" aria-label="Edit prompt result" value={output} onChange={(event) => { setOutput(event.target.value); setCompleted(false); }} /> : <PromptResult text={output} format={format} />}
              {changes && <div className="prompt-changes"><span className="field-label">Changes returned by the AI provider</span><PromptResult text={changes} format="bullets" /></div>}
              {completed && <p className="prompt-success-status" role="status"><Sparkles aria-hidden="true" /> Provider response received.</p>}
              <div className="prompt-result-actions"><CopyButton text={promptTextForFormat(output, format)} /><button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing((value) => !value)}><span className="btn-content">{editing ? "Finish editing" : "Edit result"}</span></button>{resultMode === "generate" && <button type="button" className="btn btn-ghost btn-sm" disabled={loading} onClick={() => runRequest("generate")}><span className="btn-content"><RefreshCcw aria-hidden="true" /> Regenerate</span></button>}<button type="button" className="btn btn-ghost btn-sm" onClick={startImprovingCurrentResult}><span className="btn-content"><Wand aria-hidden="true" /> Improve this</span></button></div>
            </>}
    </section>
  </div>;
}
