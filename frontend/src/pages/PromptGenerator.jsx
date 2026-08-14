import { useState } from "react";
import { Sparkles, RefreshCcw, Trash2, Wand } from "lucide-react";
import { generatePrompt, improvePrompt } from "../api/promptGenerator";
import CopyButton from "../components/CopyButton";
import ErrorBanner from "../components/ErrorBanner";
import EmptyState from "../components/EmptyState";

export default function PromptGenerator() {
  const [mode, setMode] = useState("generate");

  // generate mode fields
  const [idea, setIdea] = useState("");
  const [purpose, setPurpose] = useState("");
  const [technology, setTechnology] = useState("");
  const [style, setStyle] = useState("");
  const [requirements, setRequirements] = useState("");
  const [detailLevel, setDetailLevel] = useState("detailed");

  // improve mode field
  const [existingPrompt, setExistingPrompt] = useState("");
  const [changes, setChanges] = useState("");

  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleGenerate() {
    if (!idea.trim()) return;
    setLoading(true); setError(""); setChanges("");
    try {
      const res = await generatePrompt({ idea, purpose, technology, style, requirements, detail_level: detailLevel });
      setOutput(res.prompt);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleImprove() {
    if (!existingPrompt.trim()) return;
    setLoading(true); setError("");
    try {
      const res = await improvePrompt(existingPrompt);
      setOutput(res.improved);
      setChanges(res.changes);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleClear() {
    setIdea(""); setPurpose(""); setTechnology(""); setStyle(""); setRequirements("");
    setExistingPrompt(""); setOutput(""); setChanges(""); setError("");
  }

  return (
    <>
      <div className="page-header">
        <div className="page-eyebrow">Tool</div>
        <h1>Prompt Generator</h1>
        <p>Turn a simple idea into a structured, well-formed AI prompt.</p>
      </div>

      <ErrorBanner message={error} />

      <div className="segmented" style={{ marginBottom: 16 }}>
        <button className={mode === "generate" ? "active" : ""} onClick={() => setMode("generate")}>Generate new</button>
        <button className={mode === "improve" ? "active" : ""} onClick={() => setMode("improve")}>Improve existing</button>
      </div>

      {mode === "generate" ? (
        <div className="card">
          <div className="field-label"><span>Your idea</span></div>
          <div className="textarea-wrap">
            <textarea value={idea} onChange={(e) => setIdea(e.target.value)} placeholder='e.g. "I want to create a restaurant website."' style={{ minHeight: 90 }} />
          </div>

          <div className="tool-grid" style={{ marginTop: 14 }}>
            <div>
              <div className="field-label">Purpose (optional)</div>
              <input type="text" style={{ width: "100%" }} value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="Website, app, document…" />
            </div>
            <div>
              <div className="field-label">Technology (optional)</div>
              <input type="text" style={{ width: "100%" }} value={technology} onChange={(e) => setTechnology(e.target.value)} placeholder="React, Django…" />
            </div>
            <div>
              <div className="field-label">Style (optional)</div>
              <input type="text" style={{ width: "100%" }} value={style} onChange={(e) => setStyle(e.target.value)} placeholder="Modern, minimal…" />
            </div>
            <div>
              <div className="field-label">Detail level</div>
              <select value={detailLevel} onChange={(e) => setDetailLevel(e.target.value)} style={{ width: "100%" }}>
                <option value="brief">Brief</option>
                <option value="detailed">Detailed</option>
              </select>
            </div>
          </div>

          <div style={{ marginTop: 14 }}>
            <div className="field-label">Required features (optional)</div>
            <input type="text" style={{ width: "100%" }} value={requirements} onChange={(e) => setRequirements(e.target.value)} placeholder="Menu, booking, contact page…" />
          </div>

          <div className="btn-row">
            <button className="btn btn-primary" onClick={handleGenerate} disabled={loading || !idea.trim()}>
              {loading ? <span className="spinner" /> : <Sparkles />} {loading ? "Generating…" : "Generate"}
            </button>
            <button className="btn btn-ghost" onClick={handleClear}><Trash2 /> Clear</button>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="field-label"><span>Existing prompt</span></div>
          <div className="textarea-wrap">
            <textarea value={existingPrompt} onChange={(e) => setExistingPrompt(e.target.value)} placeholder='e.g. "make a website for me"' />
          </div>
          <div className="btn-row">
            <button className="btn btn-primary" onClick={handleImprove} disabled={loading || !existingPrompt.trim()}>
              {loading ? <span className="spinner" /> : <Wand />} {loading ? "Improving…" : "Improve Prompt"}
            </button>
            <button className="btn btn-ghost" onClick={handleClear}><Trash2 /> Clear</button>
          </div>
        </div>
      )}

      <div className="card" style={{ marginTop: 20 }}>
        <div className="field-label" style={{ marginBottom: 0 }}>Result</div>
        {output ? (
          <>
            <div className="output-block" style={{ marginTop: 10 }}>{output}</div>
            {changes && (
              <div style={{ marginTop: 12 }}>
                <div className="field-label">What was improved</div>
                <div className="explanation-note" style={{ whiteSpace: "pre-wrap" }}>{changes}</div>
              </div>
            )}
            <div className="btn-row">
              <CopyButton text={output} />
              {mode === "generate" && (
                <button className="btn btn-ghost" onClick={handleGenerate}><RefreshCcw /> Regenerate</button>
              )}
            </div>
          </>
        ) : (
          <EmptyState>No prompt yet. Fill in your idea above and generate one.</EmptyState>
        )}
      </div>
    </>
  );
}
