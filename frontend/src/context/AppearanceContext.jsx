import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const AppearanceContext = createContext(null);
const APPEARANCE_KEY = "english-assistant-appearance";
const MOTION_KEY = "english-assistant-motion";

function readPreference(key, fallback) {
  try {
    return window.localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

function readSystemTheme() {
  return window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ? "dark" : "light";
}

export function AppearanceProvider({ children }) {
  const [appearance, setAppearance] = useState(() => {
    const saved = readPreference(APPEARANCE_KEY, readPreference("theme", "system"));
    return ["light", "dark", "system"].includes(saved) ? saved : "system";
  });
  const [motion, setMotion] = useState(() => {
    const saved = readPreference(MOTION_KEY, "system");
    return ["system", "off"].includes(saved) ? saved : "system";
  });
  const [systemTheme, setSystemTheme] = useState(readSystemTheme);

  const resolvedTheme = appearance === "system" ? systemTheme : appearance;

  useEffect(() => {
    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!media) return undefined;
    const update = () => {
      const nextTheme = media.matches ? "dark" : "light";
      if (nextTheme === systemTheme) return;
      const apply = () => {
        setSystemTheme(nextTheme);
        if (appearance === "system") document.documentElement.dataset.theme = nextTheme;
      };
      const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      if (appearance === "system" && motion !== "off" && !prefersReduced && document.startViewTransition) {
        try { document.startViewTransition(apply); } catch { apply(); }
      } else apply();
    };
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, [appearance, motion, systemTheme]);

  const changeAppearance = useCallback((nextAppearance) => {
    if (!["light", "dark", "system"].includes(nextAppearance) || nextAppearance === appearance) return;
    const nextTheme = nextAppearance === "system" ? readSystemTheme() : nextAppearance;
    const apply = () => {
      document.documentElement.dataset.appearance = nextAppearance;
      document.documentElement.dataset.theme = nextTheme;
      setAppearance(nextAppearance);
    };
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (motion !== "off" && !prefersReduced && document.startViewTransition) {
      try { document.startViewTransition(apply); } catch { apply(); }
    } else apply();
  }, [appearance, motion]);

  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
    document.documentElement.dataset.appearance = appearance;
    document.documentElement.dataset.motion = motion;
    try {
      window.localStorage.setItem(APPEARANCE_KEY, appearance);
      window.localStorage.setItem(MOTION_KEY, motion);
      window.localStorage.setItem("theme", resolvedTheme);
    } catch {
      // The current session still works when browser storage is unavailable.
    }
  }, [appearance, motion, resolvedTheme]);

  useEffect(() => {
    const root = document.documentElement;
    const updateVisibility = () => {
      root.dataset.pageVisible = document.visibilityState === "visible" ? "true" : "false";
    };
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  const value = useMemo(
    () => ({ appearance, setAppearance, changeAppearance, motion, setMotion, resolvedTheme }),
    [appearance, changeAppearance, motion, resolvedTheme],
  );

  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}

export function useAppearance() {
  const context = useContext(AppearanceContext);
  if (!context) throw new Error("useAppearance must be used inside AppearanceProvider");
  return context;
}
