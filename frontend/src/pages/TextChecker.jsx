import { useState } from "react";
import { SpellCheck2, CheckCircle2, Trash2, Undo2, Sparkles } from "lucide-react";
import { checkSpelling, ignoreWord } from "../api/spellchecker";
import { checkGrammar } from "../api/grammar";
import CopyButton from "../components/CopyButton";
import ErrorBanner from "../components/ErrorBanner";
import CharCount from "../components/CharCount";
import EmptyState from "../components/EmptyState";

// Swap `find` back to `replacement` (or vice versa) at its first occurrence.
function swapOnce(text, find, replacement) {
  const idx = text.indexOf(find);
  if (idx === -1) return text;
  return text.slice(0, idx) + replacement + text.slice(idx + find.length);
}

export default function TextChecker() {
  const [text, setText] = useState("");
  const [rows, setRows] = useState([]); // { id, type, before, after, explanation, status }
  const [loadingType, setLoadingType] = useState(null); // "spelling" | "grammar" | null
  const [error, setError] = useState("");
  const [nextId, setNextId] = useState(1);

  const activeCount = rows.filter((r) => r.status === "active").length;

  async function handleFixSpelling() {
    if (!text.trim()) return;
    setLoadingType("spelling");
    setError("");
    try {
      const res = await checkSpelling(text);
      setText(res.corrected);
      let id = nextId;
      const newRows = res.errors.map((e) => ({
        id: id++,
        type: "spelling",
        before: e.word,
        after: e.correction,
        status: "active",
      }));
      setNextId(id);
      setRows((prev) => [...prev.filter((r) => r.type !== "spelling"), ...newRows]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingType(null);
    }
  }

  async function handleFixGrammar() {
    if (!text.trim()) return;
    setLoadingType("grammar");
    setError("");
    try {
      const res = await checkGrammar(text);
      setText(res.corrected);
      let id = nextId;
      const newRows = res.errors.map((e) => ({
        id: id++,
        type: "grammar",
        before: e.original,
        after: e.correction,
        explanation: e.explanation,
        status: "active",
      }));
      setNextId(id);
      setRows((prev) => [...prev.filter((r) => r.type !== "grammar"), ...newRows]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingType(null);
    }
  }

  async function handleIgnore(row) {
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: "ignoring" } : r)));
    setText((prev) => swapOnce(prev, row.after, row.before));

    if (row.type === "spelling") {
      try {
        await ignoreWord(row.before);
      } catch {
        // Even if the whitelist call fails, the text revert already happened —
        // worst case it gets flagged again next time, which is a safe failure mode.
      }
    }
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: "ignored" } : r)));
  }

  function handleClear() {
    setText("");
    setRows([]);
    setError("");
  }

  const visibleRows = rows.filter((r) => r.status !== "ignored");

  return (
    <>
      <div className="page-header">
        <div className="page-eyebrow">Tool</div>
        <h1>Text Checker</h1>
        <p>Fix spelling and grammar in one place. Corrections apply instantly — ignore anything that shouldn't have changed.</p>
      </div>

      <ErrorBanner message={error} />

      <div className="card">
        <div className="field-label">
          <span>Your text</span>
          <CharCount text={text} />
        </div>
        <div className="textarea-wrap">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type or paste your text here…"
            style={{ minHeight: 220 }}
          />
        </div>

        <div className="checker-actions">
          <button
            className="btn btn-primary btn-lg"
            onClick={handleFixSpelling}
            disabled={loadingType !== null || !text.trim()}
          >
            {loadingType === "spelling" ? <span className="spinner" /> : <SpellCheck2 />}
            {loadingType === "spelling" ? "Checking spelling…" : "Fix Spelling"}
          </button>
          <button
            className="btn btn-accent btn-lg"
            onClick={handleFixGrammar}
            disabled={loadingType !== null || !text.trim()}
          >
            {loadingType === "grammar" ? <span className="spinner" /> : <CheckCircle2 />}
            {loadingType === "grammar" ? "Checking grammar…" : "Fix Grammar"}
          </button>
        </div>

        <div className="btn-row">
          <CopyButton text={text} />
          <button className="btn btn-ghost" onClick={handleClear}><Trash2 /> Clear</button>
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="field-label" style={{ marginBottom: 0 }}>
          <span>Corrections {activeCount > 0 && <span className="issue-chip">{activeCount}</span>}</span>
        </div>

        {visibleRows.length === 0 ? (
          <EmptyState>
            {rows.length === 0
              ? "No corrections yet. Click Fix Spelling or Fix Grammar above."
              : "Everything here has been ignored — good to go."}
          </EmptyState>
        ) : (
          <table className="review-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Changed</th>
                <th>To</th>
                <th>Why</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((r) => (
                <tr key={r.id} style={{ opacity: r.status === "ignoring" ? 0.5 : 1 }}>
                  <td>
                    <span className={`type-chip type-${r.type}`}>
                      {r.type === "spelling" ? "Spelling" : "Grammar"}
                    </span>
                  </td>
                  <td className="word-original">{r.before}</td>
                  <td className="word-correction">{r.after}</td>
                  <td className="explanation-note">{r.explanation || "—"}</td>
                  <td>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => handleIgnore(r)}
                      disabled={r.status === "ignoring"}
                    >
                      <Undo2 /> Ignore
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {rows.some((r) => r.type === "spelling" && r.status === "ignored") && (
          <p className="count-meta" style={{ marginTop: 12 }}>
            <Sparkles size={12} style={{ verticalAlign: "-2px" }} /> Ignored words are remembered — manage them anytime in Settings.
          </p>
        )}
      </div>
    </>
  );
}
