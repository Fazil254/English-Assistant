import { useEffect, useState } from "react";
import { Moon, Sun, X } from "lucide-react";
import { listIgnoredWords, removeIgnoredWord } from "../api/spellchecker";
import EmptyState from "../components/EmptyState";
import ErrorBanner from "../components/ErrorBanner";

function useTheme() {
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  return [theme, setTheme];
}

export default function Settings() {
  const [theme, setTheme] = useTheme();
  const [words, setWords] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listIgnoredWords()
      .then((res) => setWords(res.words))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleRemove(id) {
    try {
      await removeIgnoredWord(id);
      setWords((prev) => prev.filter((w) => w.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="page-header">
        <div className="page-eyebrow">Library</div>
        <h1>Settings</h1>
        <p>Appearance and the personal word list used by the spell checker.</p>
      </div>

      <ErrorBanner message={error} />

      <div className="card">
        <div className="settings-row">
          <div>
            <div className="settings-row-title">Dark mode</div>
            <div className="settings-row-desc">Switch between light and dark appearance.</div>
          </div>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? <Sun /> : <Moon />} {theme === "dark" ? "Light" : "Dark"}
          </button>
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="field-label" style={{ marginBottom: 0 }}>
          Ignored words (names &amp; brands)
        </div>
        <p className="count-meta" style={{ marginTop: 6 }}>
          Words you've told the spell checker to skip. This list is shared across spelling, grammar, and rewrite.
        </p>

        {loading ? (
          <p className="count-meta">Loading…</p>
        ) : words.length === 0 ? (
          <EmptyState>No ignored words yet. They're added automatically when you hit "Ignore" in the Spell Checker.</EmptyState>
        ) : (
          <table className="review-table">
            <thead>
              <tr><th>Word</th><th>Added</th><th></th></tr>
            </thead>
            <tbody>
              {words.map((w) => (
                <tr key={w.id}>
                  <td className="word-correction">{w.word}</td>
                  <td className="count-meta">{new Date(w.created_at).toLocaleDateString()}</td>
                  <td>
                    <button className="btn btn-ghost btn-sm" onClick={() => handleRemove(w.id)}>
                      <X /> Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="field-label" style={{ marginBottom: 0 }}>Connected services</div>
        <p className="count-meta" style={{ marginTop: 6 }}>
          Configured in the backend's <code>.env</code> file — LibreTranslate, LanguageTool, and Ollama.
          If a tool shows a "service unavailable" error, that local service isn't running.
        </p>
      </div>
    </>
  );
}
