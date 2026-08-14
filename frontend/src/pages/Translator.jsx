import { useState } from "react";
import { ArrowLeftRight, Languages, Trash2 } from "lucide-react";
import { translateText } from "../api/translator";
import CopyButton from "../components/CopyButton";
import ErrorBanner from "../components/ErrorBanner";
import CharCount from "../components/CharCount";
import EmptyState from "../components/EmptyState";

const LANGS = { en: "English", ml: "Malayalam" };

export default function Translator() {
  const [source, setSource] = useState("en");
  const [target, setTarget] = useState("ml");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleTranslate() {
    if (!input.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await translateText(input, source, target);
      setOutput(res.translation);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSwap() {
    setSource(target);
    setTarget(source);
    setInput(output);
    setOutput(input);
  }

  function handleClear() {
    setInput("");
    setOutput("");
    setError("");
  }

  return (
    <>
      <div className="page-header">
        <div className="page-eyebrow">Tool</div>
        <h1>Translator</h1>
        <p>Translate between English and Malayalam.</p>
      </div>

      <ErrorBanner message={error} />

      <div className="tool-grid">
        <div className="card">
          <div className="field-label">
            <select value={source} onChange={(e) => setSource(e.target.value)}>
              {Object.entries(LANGS).map(([code, name]) => (
                <option key={code} value={code}>{name}</option>
              ))}
            </select>
            <CharCount text={input} />
          </div>
          <div className="textarea-wrap">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type or paste text here…"
            />
          </div>
        </div>

        <div className="card">
          <div className="field-label">
            <select value={target} onChange={(e) => setTarget(e.target.value)}>
              {Object.entries(LANGS).map(([code, name]) => (
                <option key={code} value={code}>{name}</option>
              ))}
            </select>
            <CharCount text={output} />
          </div>
          {output ? (
            <div className="output-block">{output}</div>
          ) : (
            <EmptyState>No text yet. Enter something on the left to get started.</EmptyState>
          )}
        </div>
      </div>

      <div className="btn-row">
        <button className="btn btn-primary" onClick={handleTranslate} disabled={loading || !input.trim()}>
          {loading ? <span className="spinner" /> : <Languages />} {loading ? "Translating…" : "Translate"}
        </button>
        <button className="btn btn-ghost" onClick={handleSwap}><ArrowLeftRight /> Swap</button>
        <CopyButton text={output} />
        <button className="btn btn-ghost" onClick={handleClear}><Trash2 /> Clear</button>
      </div>
    </>
  );
}
