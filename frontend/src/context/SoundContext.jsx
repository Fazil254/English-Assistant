import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

const SoundContext = createContext(null);
const ENABLED_KEY = "english-assistant-sounds-enabled";
const VOLUME_KEY = "english-assistant-sounds-volume";
const TYPING_ENABLED_KEY = "english-assistant-typing-sounds-enabled";
const TYPING_VOLUME_KEY = "english-assistant-typing-sounds-volume";
const DEFAULT_VOLUME = 0.25;
const DEFAULT_TYPING_VOLUME = 0.42;

// Each profile has its own timbre, envelope and pitch movement. The compact
// WebAudio fallback keeps the experience available without bundled media.
export const SOUND_PROFILES = [
  { id: "primary", name: "Primary button", description: "Pixabay App Interface Click 2; procedural fallback if unavailable.", assetKey: "app-click", notes: [[520, 0, 0.075, "sine"], [760, 0.055, 0.09, "sine"]] },
  { id: "secondary", name: "Secondary button", description: "Pixabay App Interface Click 2; procedural fallback if unavailable.", assetKey: "app-click", notes: [[690, 0, 0.08, "triangle"]] },
  { id: "navigation", name: "Navigation", description: "Pixabay App Interface Click 2; procedural fallback if unavailable.", assetKey: "app-click", notes: [[460, 0, 0.075, "sine"], [620, 0.07, 0.09, "sine"]] },
  { id: "radio", name: "Radio selection", description: "Pixabay UI Pop; procedural fallback if unavailable.", assetKey: "ui-pop", notes: [[1080, 0, 0.035, "square"]] },
  { id: "toggle-on", name: "Toggle on", description: "Pixabay UI Pop; procedural fallback if unavailable.", assetKey: "ui-pop", notes: [[540, 0, 0.05, "triangle"], [820, 0.045, 0.07, "sine"]] },
  { id: "toggle-off", name: "Toggle off", description: "Pixabay UI Pop; procedural fallback if unavailable.", assetKey: "ui-pop", notes: [[760, 0, 0.05, "triangle"], [500, 0.045, 0.08, "sine"]] },
  { id: "theme-dark", name: "Theme: dark", description: "Low, calm two-note descent with a soft falling air sweep.", notes: [[440, 0, 0.1, "sine"], [330, 0.09, 0.12, "triangle"]], noise: [1050, 260, 0.17, "lowpass"] },
  { id: "theme-light", name: "Theme: light", description: "Airy two-note lift with a light rising sweep.", notes: [[480, 0, 0.08, "sine"], [720, 0.075, 0.11, "sine"]], noise: [300, 1550, 0.17, "bandpass"] },
  { id: "language-swap", name: "Language swap", description: "Short fluid, rising air movement.", notes: [[390, 0, 0.2, "sine", 1.75]], noise: [420, 1900, 0.2, "bandpass"] },
  { id: "language-select", name: "Language selection", description: "Pixabay UI Pop; procedural fallback if unavailable.", assetKey: "ui-pop", notes: [[640, 0, 0.07, "triangle"]] },
  { id: "dropdown-open", name: "Dropdown open", description: "Pixabay UI Pop; procedural fallback if unavailable.", assetKey: "ui-pop", notes: [[510, 0, 0.055, "sine"], [690, 0.045, 0.06, "sine"]] },
  { id: "dropdown-close", name: "Dropdown close", description: "Pixabay UI Pop; procedural fallback if unavailable.", assetKey: "ui-pop", notes: [[670, 0, 0.05, "sine"], [470, 0.04, 0.065, "sine"]] },
  { id: "copy", name: "Copy", description: "Pixabay App Interface Click 2; procedural fallback if unavailable.", assetKey: "app-click", notes: [[940, 0, 0.035, "square"], [1180, 0.05, 0.04, "square"]] },
  { id: "paste", name: "Paste", description: "Pixabay App Interface Click 2; procedural fallback if unavailable.", assetKey: "app-click", notes: [[580, 0, 0.11, "triangle", 0.72]] },
  { id: "clear", name: "Clear", description: "Pixabay App Interface Click 2; procedural fallback if unavailable.", assetKey: "app-click", notes: [[1450, 0, 0.16, "sine"]] },
  { id: "download", name: "Download", description: "Pixabay App Interface Click 2; procedural fallback if unavailable.", assetKey: "app-click", notes: [[420, 0, 0.075, "triangle"], [840, 0.07, 0.12, "sine"]] },
  { id: "translation-success", name: "Translation complete", description: "Gentle three-note resolution.", notes: [[500, 0, 0.07, "sine"], [640, 0.07, 0.07, "sine"], [800, 0.14, 0.11, "sine"]] },
  { id: "correction-success", name: "Correction complete", description: "Balanced, warm two-note finish.", notes: [[620, 0, 0.1, "triangle"], [780, 0.09, 0.12, "sine"]] },
  { id: "ai-success", name: "AI response complete", description: "Soft spacious three-tone bloom.", notes: [[440, 0, 0.13, "sine"], [660, 0.12, 0.14, "sine"], [880, 0.24, 0.16, "triangle"]] },
  { id: "error", name: "Error", description: "Restrained, low dissonant pair.", notes: [[340, 0, 0.1, "triangle"], [285, 0.075, 0.12, "sine"]] },
];

export const TYPING_PROFILES = [
  { id: "typing-normal", name: "Normal key", description: "Soft, short synthetic keyboard tap.", typing: true, notes: [[740, 0, 0.021, "triangle", 0.91], [1120, 0.002, 0.014, "sine", 0.88]] },
  { id: "typing-space", name: "Space", description: "A slightly lower, softer key tap.", typing: true, notes: [[570, 0, 0.026, "sine", 0.94], [880, 0.003, 0.014, "triangle", 0.9]] },
  { id: "typing-backspace", name: "Backspace / Delete", description: "A muted descending key tap.", typing: true, notes: [[650, 0, 0.024, "triangle", 0.78], [460, 0.004, 0.018, "sine", 0.9]] },
  { id: "typing-enter", name: "Enter", description: "A restrained two-part confirmation tap.", typing: true, notes: [[610, 0, 0.026, "triangle", 0.9], [820, 0.008, 0.025, "sine", 0.96]] },
];

const profileMap = new Map([...SOUND_PROFILES, ...TYPING_PROFILES].map((profile) => [profile.id, profile]));
const AUDIO_ASSETS = {
  "app-click": `${import.meta.env.BASE_URL}audio-local/app-interface-click-2.mp3`,
  "ui-pop": `${import.meta.env.BASE_URL}audio-local/ui-pop-sound.mp3`,
};
const audioBuffers = new Map();
const audioPeaks = new Map();
let sharedContext;
let activeSources = [];
let activeTypingGroups = [];
let audioLoadPromise;
let importantFeedbackUntil = 0;
const lastTypingAt = new Map();
const composingTargets = new WeakSet();
const typingIntervals = { "typing-space": 56, "typing-enter": 75, "typing-backspace": 40, "typing-normal": 34 };

function ensureAudioContext() {
  if (typeof window === "undefined") return null;
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return null;
  if (!sharedContext || sharedContext.state === "closed") sharedContext = new Context();
  if (sharedContext.state === "suspended") sharedContext.resume().catch(() => {});
  return sharedContext;
}

function stopSources() {
  activeSources.forEach((source) => { try { source.stop(); } catch { /* Already stopped. */ } });
  activeSources = [];
  activeTypingGroups = [];
}

function playTypingProfile(id, volume) {
  const profile = profileMap.get(id);
  if (performance.now() < importantFeedbackUntil) return 0;
  const context = ensureAudioContext();
  if (!profile?.typing || !context || volume <= 0) return 0;
  while (activeTypingGroups.length >= 3) {
    const oldest = activeTypingGroups.shift();
    oldest.nodes.forEach((source) => { try { source.stop(); } catch { /* Already stopped. */ } });
  }
  const now = context.currentTime + 0.002;
  const master = context.createGain();
  master.gain.setValueAtTime(Math.max(0.0001, Math.min(1, volume * 0.82)), now);
  master.connect(context.destination);
  const group = { nodes: [], startedAt: now };
  activeTypingGroups.push(group);
  const finishNode = (source, envelope) => {
    activeSources = activeSources.filter((item) => item !== source);
    group.nodes = group.nodes.filter((item) => item !== source);
    try { source.disconnect(); envelope.disconnect(); } catch { /* Already disconnected. */ }
    if (!group.nodes.length) {
      activeTypingGroups = activeTypingGroups.filter((item) => item !== group);
      try { master.disconnect(); } catch { /* Already disconnected. */ }
    }
  };
  for (const [frequency, offset, duration, waveform, ratio = 1] of profile.notes) {
    const start = now + offset;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (ratio !== 1) oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, frequency * ratio), start + duration);
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(0.55, start + Math.min(0.004, duration / 3));
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope); envelope.connect(master);
    oscillator.start(start); oscillator.stop(start + duration + 0.004);
    group.nodes.push(oscillator); activeSources.push(oscillator);
    oscillator.onended = () => finishNode(oscillator, envelope);
  }
  return Math.max(...profile.notes.map((note) => note[1] + note[2]));
}

function typingKindFromInput(event, surface) {
  if (event.isComposing || composingTargets.has(surface)) return null;
  const type = event.inputType || "";
  if (type === "insertCompositionText" || type === "insertFromPaste" || type === "insertFromDrop" || type === "insertFromYank" || type === "deleteByCut" || type === "historyUndo" || type === "historyRedo") return null;
  if (type === "insertLineBreak" || type === "insertParagraph") return "typing-enter";
  if (type === "deleteContentBackward" || type === "deleteContentForward" || type === "deleteWordBackward" || type === "deleteWordForward") return "typing-backspace";
  if (type === "insertText" && event.data === " ") return "typing-space";
  if (type === "insertText" || type === "insertFromComposition") return "typing-normal";
  return null;
}

function scheduleTyping(profile, playTyping) {
  const now = performance.now();
  if (now - (lastTypingAt.get("any") || 0) < 24 || now - (lastTypingAt.get(profile) || 0) < typingIntervals[profile]) return;
  lastTypingAt.set("any", now);
  lastTypingAt.set(profile, now);
  playTyping(profile);
}

function getTypingSurface(target) {
  if (!(target instanceof Element)) return false;
  const field = target.closest("textarea, input, [contenteditable='true'], [role='textbox']");
  if (!field || field.disabled || field.readOnly || field.closest("[data-sensitive='true'], [data-no-typing-sound='true']")) return false;
  const hint = `${field.getAttribute("name") || ""} ${field.id || ""} ${field.getAttribute("autocomplete") || ""}`.toLowerCase();
  if (/(password|secret|token|api[-_ ]?key|one[-_ ]?time|credit|card|cvv|ssn|email)/.test(hint)) return false;
  if (field instanceof HTMLInputElement) {
    const type = (field.type || "text").toLowerCase();
    if (!["text", "search", "number", "tel", "url"].includes(type)) return false;
  }
  return field;
}

function measurePeak(buffer) {
  let peak = 0;
  for (let channelIndex = 0; channelIndex < buffer.numberOfChannels; channelIndex += 1) {
    const samples = buffer.getChannelData(channelIndex);
    for (let index = 0; index < samples.length; index += 1) peak = Math.max(peak, Math.abs(samples[index]));
  }
  return peak;
}

function preloadAudioAssets() {
  if (audioLoadPromise) return audioLoadPromise;
  audioLoadPromise = (async () => {
    let context;
    try { context = ensureAudioContext(); } catch { context = null; }
    const results = {};
    if (!context) return Object.fromEntries(Object.keys(AUDIO_ASSETS).map((key) => [key, "fallback"]));
    await Promise.all(Object.entries(AUDIO_ASSETS).map(async ([key, url]) => {
      try {
        const response = await fetch(url, { cache: "force-cache", credentials: "same-origin" });
        if (!response.ok) throw new Error(`Audio request failed (${response.status}).`);
        const bytes = await response.arrayBuffer();
        const buffer = await context.decodeAudioData(bytes.slice(0));
        const peak = measurePeak(buffer);
        if (!peak || !Number.isFinite(buffer.duration)) throw new Error("Decoded audio is empty.");
        audioBuffers.set(key, buffer);
        audioPeaks.set(key, peak);
        results[key] = "ready";
      } catch {
        results[key] = "fallback";
      }
    }));
    return results;
  })().catch(() => Object.fromEntries(Object.keys(AUDIO_ASSETS).map((key) => [key, "fallback"])));
  return audioLoadPromise;
}

function playDecodedAsset(key, volume) {
  const buffer = audioBuffers.get(key);
  const context = ensureAudioContext();
  if (!buffer || !context || volume <= 0) return 0;
  const peak = audioPeaks.get(key) || 1;
  const now = context.currentTime + 0.004;
  const source = context.createBufferSource();
  const gain = context.createGain();
  const normalizedGain = Math.min(1, (0.62 * volume) / peak);
  const fadeIn = Math.min(0.006, buffer.duration / 5);
  const fadeOut = Math.min(0.035, buffer.duration / 4);
  const fadeOutStart = Math.max(now + fadeIn, now + buffer.duration - fadeOut);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(Math.max(0.0001, normalizedGain), now + fadeIn);
  gain.gain.setValueAtTime(Math.max(0.0001, normalizedGain), fadeOutStart);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + buffer.duration);
  source.buffer = buffer;
  source.connect(gain); gain.connect(context.destination);
  source.onended = () => {
    activeSources = activeSources.filter((item) => item !== source);
    try { source.disconnect(); gain.disconnect(); } catch { /* Optional audio cleanup. */ }
  };
  source.start(now);
  activeSources.push(source);
  return buffer.duration;
}

function playProfile(id, volume) {
  const profile = profileMap.get(id) || profileMap.get("secondary");
  if (profile.typing) return playTypingProfile(profile.id, volume);
  const context = ensureAudioContext();
  if (!context || volume <= 0) return;
  stopSources();
  if (profile.assetKey && audioBuffers.has(profile.assetKey)) return playDecodedAsset(profile.assetKey, volume);
  const now = context.currentTime + 0.012;
  const master = context.createGain();
  // Three procedural voices can coincide in the AI completion profile; keep
  // their summed peak comfortably below digital full scale at max volume.
  master.gain.setValueAtTime(Math.max(0.0001, volume * 0.28), now);
  master.connect(context.destination);
  const endAt = { value: now + 0.18 };

  for (const [frequency, offset, duration, waveform, ratio = 1] of profile.notes || []) {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    const start = now + offset;
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (ratio !== 1) oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, frequency * ratio), start + duration);
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(1, start + Math.min(0.012, duration / 3));
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope); envelope.connect(master);
    oscillator.start(start); oscillator.stop(start + duration + 0.015);
    oscillator.onended = () => { activeSources = activeSources.filter((item) => item !== oscillator); try { oscillator.disconnect(); envelope.disconnect(); } catch { /* Optional audio cleanup. */ } };
    activeSources.push(oscillator);
    endAt.value = Math.max(endAt.value, start + duration + 0.02);
  }

  if (profile.noise) {
    const [startHz, endHz, duration, filterType] = profile.noise;
    const length = Math.max(1, Math.round(context.sampleRate * duration));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) channel[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 2;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const envelope = context.createGain();
    filter.type = filterType; filter.frequency.setValueAtTime(startHz, now); filter.frequency.exponentialRampToValueAtTime(endHz, now + duration);
    envelope.gain.setValueAtTime(Math.max(0.0001, volume * 0.25), now); envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.buffer = buffer; source.connect(filter); filter.connect(envelope); envelope.connect(context.destination);
    source.start(now); source.stop(now + duration + 0.02); source.onended = () => { activeSources = activeSources.filter((item) => item !== source); try { source.disconnect(); filter.disconnect(); envelope.disconnect(); } catch { /* Optional audio cleanup. */ } };
    activeSources.push(source); endAt.value = now + duration + 0.02;
  }
  window.setTimeout(() => { if (master.context.state !== "closed") { try { master.disconnect(); } catch { /* Already disconnected. */ } } }, Math.max(0, (endAt.value - context.currentTime) * 1000 + 100));
  const duration = Math.max(0.13, endAt.value - now);
  if (["translation-success", "correction-success", "ai-success", "error"].includes(profile.id)) {
    importantFeedbackUntil = performance.now() + duration * 1000;
  }
  return duration;
}

function readEnabled() { try { return localStorage.getItem(ENABLED_KEY) === "true"; } catch { return false; } }
function readVolume() { try { const value = Number(localStorage.getItem(VOLUME_KEY)); return Number.isFinite(value) && value >= 0 && value <= 1 ? value : DEFAULT_VOLUME; } catch { return DEFAULT_VOLUME; } }
function readTypingEnabled() { try { return localStorage.getItem(TYPING_ENABLED_KEY) === "true"; } catch { return false; } }
function readTypingVolume() { try { const value = Number(localStorage.getItem(TYPING_VOLUME_KEY)); return Number.isFinite(value) && value >= 0 && value <= 1 ? value : DEFAULT_TYPING_VOLUME; } catch { return DEFAULT_TYPING_VOLUME; } }

export function SoundProvider({ children }) {
  const [enabled, setEnabledState] = useState(readEnabled);
  const [volume, setVolumeState] = useState(readVolume);
  const [typingEnabled, setTypingEnabledState] = useState(readTypingEnabled);
  const [typingVolume, setTypingVolumeState] = useState(readTypingVolume);
  const [previewing, setPreviewing] = useState(false);
  const [assetStatus, setAssetStatus] = useState({ "app-click": "idle", "ui-pop": "idle" });
  const previewRun = useRef(0);
  const openSelects = useRef(new WeakSet());

  const prepareAudio = useCallback(async () => {
    setAssetStatus((current) => Object.fromEntries(Object.keys(AUDIO_ASSETS).map((key) => [key, current[key] === "ready" ? "ready" : "loading"])));
    const result = await preloadAudioAssets();
    setAssetStatus(result);
    return result;
  }, []);
  const setEnabled = useCallback((next) => {
    const value = Boolean(next);
    setEnabledState(value);
    try { localStorage.setItem(ENABLED_KEY, String(value)); } catch { /* Persistence is optional. */ }
    if (value) { ensureAudioContext(); void prepareAudio(); }
    else stopSources();
  }, [prepareAudio]);
  const setVolume = useCallback((next) => {
    const value = Math.min(1, Math.max(0, Number(next) || 0));
    setVolumeState(value);
    try { localStorage.setItem(VOLUME_KEY, String(value)); } catch { /* Persistence is optional. */ }
  }, []);
  const setTypingEnabled = useCallback((next) => {
    const value = Boolean(next);
    setTypingEnabledState(value);
    try { localStorage.setItem(TYPING_ENABLED_KEY, String(value)); } catch { /* Persistence is optional. */ }
  }, []);
  const setTypingVolume = useCallback((next) => {
    const value = Math.min(1, Math.max(0, Number(next) || 0));
    setTypingVolumeState(value);
    try { localStorage.setItem(TYPING_VOLUME_KEY, String(value)); } catch { /* Persistence is optional. */ }
  }, []);
  const stop = useCallback(() => { previewRun.current += 1; setPreviewing(false); stopSources(); }, []);
  const play = useCallback((id = "secondary", force = false) => {
    if (!force && !enabled) return 0;
    const profile = profileMap.get(id);
    try { return playProfile(id, profile?.typing ? volume * typingVolume : volume) || 0; } catch { return 0; }
  }, [enabled, volume, typingVolume]);
  const playTyping = useCallback((id = "typing-normal") => {
    if (!enabled || !typingEnabled) return 0;
    try { return playTypingProfile(id, volume * typingVolume) || 0; } catch { return 0; }
  }, [enabled, typingEnabled, volume, typingVolume]);
  const preview = useCallback(async (id) => {
    previewRun.current += 1; setPreviewing(false); stopSources();
    const profile = profileMap.get(id);
    if (profile?.assetKey && !audioBuffers.has(profile.assetKey)) await prepareAudio();
    return play(id, true);
  }, [play, prepareAudio]);
  const previewTyping = useCallback((id = "typing-normal") => {
    stopSources();
    try { return playTypingProfile(id, volume * typingVolume) || 0; } catch { return 0; }
  }, [volume, typingVolume]);
  const testTyping = useCallback(async () => {
    stopSources();
    const run = ++previewRun.current;
    setPreviewing(true);
    for (const profile of TYPING_PROFILES) {
      if (run !== previewRun.current) break;
      playTypingProfile(profile.id, volume * typingVolume);
      await new Promise((resolve) => window.setTimeout(resolve, 125));
    }
    if (run === previewRun.current) setPreviewing(false);
  }, [volume, typingVolume]);
  const testAll = useCallback(async () => {
    stopSources();
    const run = ++previewRun.current;
    setPreviewing(true);
    await prepareAudio();
    for (const profile of SOUND_PROFILES) {
      if (run !== previewRun.current) break;
      let duration = 0;
      try { duration = playProfile(profile.id, volume) || 0.18; } catch { duration = 0.18; }
      await new Promise((resolve) => window.setTimeout(resolve, (duration + 0.075) * 1000));
      if (run !== previewRun.current) break;
    }
    if (run === previewRun.current) setPreviewing(false);
  }, [prepareAudio, volume]);
  const restoreDefaults = useCallback(() => {
    stop(); setVolume(DEFAULT_VOLUME); setEnabled(false); setTypingEnabled(false); setTypingVolume(DEFAULT_TYPING_VOLUME);
  }, [setEnabled, setVolume, setTypingEnabled, setTypingVolume, stop]);
  const value = useMemo(() => ({ enabled, setEnabled, volume, setVolume, typingEnabled, setTypingEnabled, typingVolume, setTypingVolume, play, playTyping, preview, previewTyping, testAll, testTyping, stop, previewing, restoreDefaults, assetStatus, prepareAudio }), [enabled, setEnabled, volume, setVolume, typingEnabled, setTypingEnabled, typingVolume, setTypingVolume, play, playTyping, preview, previewTyping, testAll, testTyping, stop, previewing, restoreDefaults, assetStatus, prepareAudio]);
  useEffect(() => { if (enabled) void prepareAudio(); }, [enabled, prepareAudio]);
  useEffect(() => {
    if (!enabled) return undefined;
    const onBeforeInput = (event) => {
      if (!typingEnabled || !event.isTrusted) return;
      const surface = getTypingSurface(event.target);
      if (!surface) return;
      const profile = typingKindFromInput(event, surface);
      if (!profile) return;
      scheduleTyping(profile, playTyping);
    };
    const onCompositionStart = (event) => {
      if (!typingEnabled || !event.isTrusted) return;
      const surface = getTypingSurface(event.target);
      if (surface) composingTargets.add(surface);
    };
    const onCompositionEnd = (event) => {
      if (!typingEnabled || !event.isTrusted) return;
      const surface = getTypingSurface(event.target);
      if (!surface || !composingTargets.has(surface)) return;
      composingTargets.delete(surface);
      scheduleTyping("typing-normal", playTyping);
    };
    const onClick = (event) => {
      const button = event.target.closest?.("button");
      if (!button || button.disabled || button.dataset.soundManaged === "true" || button.classList.contains("animated-button") || button.getAttribute("role") === "switch") return;
      const group = button.closest('[role="group"], [role="radiogroup"]');
      if (group && button.hasAttribute("aria-pressed")) {
        if (button.getAttribute("aria-pressed") !== "true") play("radio");
        return;
      }
      play(button.matches(".btn-primary, .btn-accent") ? "primary" : "secondary");
    };
    const onPointerDown = (event) => {
      const select = event.target.closest?.("select");
      if (select && !openSelects.current.has(select)) {
        openSelects.current.add(select);
        play("dropdown-open");
      }
    };
    const onKeyDown = (event) => {
      const field = getTypingSurface(event.target);
      if (typingEnabled && event.isTrusted && event.key === "Enter" && field instanceof HTMLInputElement) scheduleTyping("typing-enter", playTyping);
      const select = event.target.closest?.("select");
      if (select && (event.altKey && event.key === "ArrowDown" || event.key === " " || event.key === "Enter") && !openSelects.current.has(select)) {
        openSelects.current.add(select);
        play("dropdown-open");
      }
    };
    const onChange = (event) => {
      const select = event.target.closest?.("select");
      if (!select) return;
      if (select.getAttribute("aria-label") === "Source language" || select.getAttribute("aria-label") === "Target language") play("language-select");
      else play("dropdown-close");
      openSelects.current.delete(select);
    };
    const onFocusOut = (event) => {
      const select = event.target.closest?.("select");
      if (select && openSelects.current.has(select)) {
        openSelects.current.delete(select);
        play("dropdown-close");
      }
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("beforeinput", onBeforeInput, true);
    document.addEventListener("compositionstart", onCompositionStart, true);
    document.addEventListener("compositionend", onCompositionEnd, true);
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("change", onChange, true);
    document.addEventListener("focusout", onFocusOut, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("beforeinput", onBeforeInput, true);
      document.removeEventListener("compositionstart", onCompositionStart, true);
      document.removeEventListener("compositionend", onCompositionEnd, true);
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("change", onChange, true);
      document.removeEventListener("focusout", onFocusOut, true);
    };
  }, [enabled, typingEnabled, play, playTyping]);
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSounds() {
  const context = useContext(SoundContext);
  if (!context) throw new Error("useSounds must be used inside SoundProvider");
  return context;
}
