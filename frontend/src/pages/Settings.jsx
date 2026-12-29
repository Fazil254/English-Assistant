import { useEffect, useMemo, useState } from "react";
import { Check, CircleHelp, Keyboard, Monitor, Moon, RotateCcw, Server, Shield, Sun, Trash2, Volume2 } from "lucide-react";
import client from "../api/client";
import { listIgnoredWords, removeIgnoredWord } from "../api/spellchecker";
import EmptyState from "../components/EmptyState";
import ErrorBanner from "../components/ErrorBanner";
import { GlassRadio, GlassSegmented, GlassSlider, GlassToggle } from "../components/glass/GlassControls";
import { useAppearance } from "../context/AppearanceContext";
import { SOUND_PROFILES, TYPING_PROFILES, useSounds } from "../context/SoundContext";

const appearanceOptions = [
  { value: "light", label: "Light", description: "Bright, clear surfaces", Icon: Sun },
  { value: "dark", label: "Dark", description: "Low-light workspace", Icon: Moon },
  { value: "system", label: "System", description: "Follow this device", Icon: Monitor },
];

const soundGroups = [
  { value: "interaction", label: "Controls" },
  { value: "transition", label: "Transitions" },
  { value: "action", label: "Actions" },
  { value: "result", label: "Results" },
];
const soundGroupIds = {
  interaction: ["primary", "secondary", "navigation", "radio", "toggle-on", "toggle-off", "language-select", "dropdown-open", "dropdown-close"],
  transition: ["theme-dark", "theme-light", "language-swap"],
  action: ["copy", "paste", "clear", "download"],
  result: ["translation-success", "correction-success", "ai-success", "error"],
};

function confirmPreferenceReset() {
  return window.confirm("Restore appearance, motion, and sound preferences to their defaults? Ignored words and all database content will remain unchanged.");
}

export default function Settings() {
  const { appearance, changeAppearance, motion, setMotion } = useAppearance();
  const {
    enabled: soundsEnabled,
    setEnabled: setSoundsEnabled,
    volume,
    setVolume,
    typingEnabled,
    setTypingEnabled,
    typingVolume,
    setTypingVolume,
    play,
    preview,
    previewTyping,
    testAll,
    testTyping,
    stop,
    previewing,
    restoreDefaults,
    assetStatus,
    prepareAudio,
  } = useSounds();
  const [words, setWords] = useState([]);
  const [wordError, setWordError] = useState("");
  const [wordsLoading, setWordsLoading] = useState(true);
  const [backendStatus, setBackendStatus] = useState("checking");
  const [soundGroup, setSoundGroup] = useState("interaction");

  useEffect(() => {
    let active = true;
    void prepareAudio();
    listIgnoredWords()
      .then((res) => { if (active) setWords(res.words); })
      .catch((err) => { if (active) setWordError(err.message); })
      .finally(() => { if (active) setWordsLoading(false); });
    client.get("/health/")
      .then((res) => { if (active) setBackendStatus(res.data?.status === "ok" ? "available" : "unavailable"); })
      .catch(() => { if (active) setBackendStatus("unavailable"); });
    return () => { active = false; };
  }, [prepareAudio]);

  const visibleProfiles = useMemo(() => {
    const ids = new Set(soundGroupIds[soundGroup]);
    return SOUND_PROFILES.filter((profile) => ids.has(profile.id));
  }, [soundGroup]);

  function selectAppearance(value) {
    if (value === appearance) return;
    const nextTheme = value === "system"
      ? (window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ? "dark" : "light")
      : value;
    if (nextTheme === (document.documentElement.dataset.theme || "light")) play("radio");
    else play(nextTheme === "dark" ? "theme-dark" : "theme-light");
    changeAppearance(value);
  }

  async function handleRemove(id) {
    try {
      await removeIgnoredWord(id);
      setWords((previous) => previous.filter((word) => word.id !== id));
    } catch (err) {
      setWordError(err.message);
      play("error");
    }
  }

  function resetAllPreferences() {
    if (!confirmPreferenceReset()) return;
    changeAppearance("system");
    setMotion("system");
    restoreDefaults();
  }

  function resetSoundPreferences() {
    if (!window.confirm("Restore sound preferences to their defaults? Sounds will be turned off; appearance, motion, ignored words, and other database content will remain unchanged.")) return;
    restoreDefaults();
  }

  return (
    <div className="settings-workspace">
      <header className="page-header settings-page-header">
        <div className="page-eyebrow">Personalize</div>
        <h1>Settings</h1>
        <p>Appearance, sound, privacy, and local word-list preferences.</p>
      </header>

      <section className="card settings-group" aria-labelledby="settings-appearance-title">
        <div className="settings-group-heading">
          <div><span className="settings-group-icon"><Sun aria-hidden="true" /></span></div>
          <div><h2 id="settings-appearance-title">Appearance</h2><p>Choose how English Assistant looks and moves.</p></div>
        </div>
        <div className="settings-appearance-grid" role="radiogroup" aria-label="Appearance">
          {appearanceOptions.map(({ value, label, description, Icon }) => (
            <GlassRadio key={value} name="settings-appearance" value={value} checked={appearance === value} onChange={selectAppearance} sound={false}>
              <span className="settings-appearance-copy"><Icon aria-hidden="true" /><strong>{label}</strong><small>{description}</small></span>
            </GlassRadio>
          ))}
        </div>
        <div className="settings-preference-row">
          <GlassToggle checked={motion === "off"} onChange={(next) => { setMotion(next ? "off" : "system"); play(next ? "toggle-on" : "toggle-off"); }} label="Reduce motion" description="Use shorter transitions and limit decorative movement." sound={false} />
        </div>
      </section>

      <section className="card settings-group" aria-labelledby="settings-sound-title">
        <div className="settings-group-heading">
          <div><span className="settings-group-icon"><Volume2 aria-hidden="true" /></span></div>
          <div><h2 id="settings-sound-title">Sound</h2><p>Optional local feedback. Sound remains off until enabled.</p></div>
        </div>
        <div className="settings-toggle-list">
          <GlassToggle
            checked={soundsEnabled}
            onChange={(next) => { setSoundsEnabled(next); void preview(next ? "toggle-on" : "toggle-off"); }}
            label="Interface sounds"
            description="Buttons, navigation, transitions, and result feedback."
            sound={false}
          />
          <GlassToggle
            checked={typingEnabled}
            onChange={(next) => { setTypingEnabled(next); play(next ? "toggle-on" : "toggle-off"); }}
            label="Typing sounds"
            description="Short local keyboard taps while editing. Requires interface sounds."
            sound={false}
          />
        </div>
        <div className="settings-slider-grid">
          <GlassSlider label="Interface volume" value={Math.round(volume * 100)} onChange={(next) => setVolume(next / 100)} />
          <GlassSlider label="Typing volume" value={Math.round(typingVolume * 100)} onChange={(next) => setTypingVolume(next / 100)} />
        </div>
      </section>

      <section className="card settings-group settings-sound-studio" aria-labelledby="sound-studio-heading">
        <div className="settings-group-heading settings-group-heading--studio">
          <div><span className="settings-group-icon"><Keyboard aria-hidden="true" /></span></div>
          <div><h2 id="sound-studio-heading">Sound Studio</h2><p>Preview the mapped real audio and procedural profiles.</p></div>
          <div className="sound-studio-actions">
            <button type="button" className="btn btn-ghost btn-sm" data-sound-managed="true" onClick={testAll} disabled={previewing}><span className="btn-content">{previewing ? "Playing…" : "Test all"}</span></button>
            <button type="button" className="btn btn-ghost btn-sm" data-sound-managed="true" onClick={stop} disabled={!previewing}><span className="btn-content">Stop</span></button>
            <button type="button" className="btn btn-ghost btn-sm" data-sound-managed="true" onClick={resetSoundPreferences}><span className="btn-content">Restore sound defaults</span></button>
          </div>
        </div>
        <p className="settings-inline-note">Real MP3s are preloaded after sound enablement and when Settings opens. Other profiles use the existing procedural fallbacks. Preview requires a user action and does not enable application sounds.</p>
        <GlassSegmented options={soundGroups} value={soundGroup} onChange={setSoundGroup} label="Sound profile category" />
        <div className="sound-profile-list settings-profile-list">
          {visibleProfiles.map((profile) => {
            const status = profile.assetKey ? assetStatus[profile.assetKey] : "fallback";
            const sourceLabel = !profile.assetKey || status === "fallback" ? "Procedural fallback" : status === "ready" ? "Real MP3 asset" : "Loading real MP3 asset";
            return <div className="sound-profile" key={profile.id}>
              <div><div className="sound-profile-name">{profile.name}</div><div className="count-meta">{profile.description}</div><div className={`sound-profile-source${status === "ready" ? " is-real" : ""}`}>{sourceLabel}</div></div>
              <button type="button" className="btn btn-ghost btn-sm" data-sound-managed="true" onClick={() => preview(profile.id)} disabled={Boolean(profile.assetKey && status !== "ready" && status !== "fallback")} aria-label={`Preview ${profile.name}`}><span className="btn-content">{profile.assetKey && status !== "ready" && status !== "fallback" ? "Loading…" : "Preview"}</span></button>
            </div>;
          })}
        </div>
        <div className="typing-sound-studio">
          <div className="typing-sound-studio-heading"><div><h3>Keyboard sequence</h3><p className="count-meta">Procedural previews only. Typed content is not stored.</p></div><button type="button" className="btn btn-ghost btn-sm" data-sound-managed="true" onClick={testTyping} disabled={previewing}><span className="btn-content">Preview sequence</span></button></div>
          <div className="typing-sound-preview-list">{TYPING_PROFILES.map((profile) => <div className="sound-profile" key={profile.id}><div><div className="sound-profile-name">{profile.name}</div><div className="count-meta">{profile.description}</div><div className="sound-profile-source">Procedural keyboard sound</div></div><button type="button" className="btn btn-ghost btn-sm" data-sound-managed="true" onClick={() => previewTyping(profile.id)} disabled={previewing} aria-label={`Preview ${profile.name} typing sound`}><span className="btn-content">Preview</span></button></div>)}</div>
        </div>
      </section>

      <section className="card settings-group" aria-labelledby="settings-words-title">
        <div className="settings-group-heading">
          <div><span className="settings-group-icon"><Check aria-hidden="true" /></span></div>
          <div><h2 id="settings-words-title">Ignored words</h2><p>Names and brands the spell checker should skip. This list is stored by the local backend and shared by sessions using this app instance.</p></div>
        </div>
        <p className="settings-inline-note">This project has no user accounts. Keep the backend on a trusted local device; do not expose the ignored-word API to an untrusted network.</p>
        <ErrorBanner message={wordError} />
        {wordsLoading ? <p className="count-meta settings-loading">Loading ignored words…</p> : words.length === 0 ? (
          <EmptyState>No ignored words yet. They are added when you choose “Ignore” in the Text Checker.</EmptyState>
        ) : (
          <div className="settings-word-table-wrap"><table className="review-table"><thead><tr><th>Word</th><th>Added</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{words.map((word) => <tr key={word.id}><td className="word-correction">{word.word}</td><td className="count-meta">{new Date(word.created_at).toLocaleDateString()}</td><td><button className="btn btn-ghost btn-sm" data-sound-managed="true" onClick={() => handleRemove(word.id)} aria-label={`Remove ${word.word} from ignored words`}><span className="btn-content"><Trash2 aria-hidden="true" /> Remove</span></button></td></tr>)}</tbody></table></div>
        )}
      </section>

      <section className="card settings-group" aria-labelledby="settings-system-title">
        <div className="settings-group-heading">
          <div><span className="settings-group-icon"><Server aria-hidden="true" /></span></div>
          <div><h2 id="settings-system-title">System and privacy</h2><p>Backend liveness and provider behavior are reported separately.</p></div>
        </div>
        <div className={`settings-backend-status is-${backendStatus}`} role="status" aria-live="polite">
          <span className="settings-status-dot" aria-hidden="true" />
          <strong>Backend</strong>
          <span>{backendStatus === "checking" ? "Checking…" : backendStatus === "available" ? "Available" : "Unavailable"}</span>
        </div>
        <p className="settings-inline-note">This check confirms only that the Django API is responding. It does not test translation, LanguageTool, or the configured AI provider. Each provider is contacted when its feature is used.</p>
        <div className="settings-info-row"><Shield aria-hidden="true" /><p>Appearance, motion, and audio preferences are stored in this browser. Text submitted for translation, grammar or spelling correction, and AI prompting is sent to the provider configured for that feature; translation and AI providers may be hosted externally, while LanguageTool may be local or remote. Review the provider privacy terms before entering confidential text. Provider credentials remain in the backend environment.</p></div>
        <div className="settings-info-row"><CircleHelp aria-hidden="true" /><p><strong>About English Assistant</strong><br />A locally runnable language productivity workspace. Its local backend and configured providers must be available for translation, correction, and prompt requests.</p></div>
        <div className="settings-reset-row"><div><strong>Restore all preferences</strong><p>Returns appearance and motion to System and restores sound defaults. Ignored words and documents are not changed.</p></div><button type="button" className="btn btn-ghost btn-sm" data-sound-managed="true" onClick={resetAllPreferences}><span className="btn-content"><RotateCcw aria-hidden="true" /> Restore preferences</span></button></div>
      </section>
    </div>
  );
}
