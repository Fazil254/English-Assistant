import { Monitor, Moon, Sun } from "lucide-react";
import { useAppearance } from "../context/AppearanceContext";
import { useSounds } from "../context/SoundContext";

const options = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

export default function AppearanceControl({ compact = false }) {
  const { appearance, resolvedTheme, changeAppearance } = useAppearance();
  const { play } = useSounds();
  const selectedIndex = options.findIndex((option) => option.value === appearance);
  function selectAppearance(value) {
    if (appearance === value) return;
    const nextTheme = value === "system"
      ? (window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ? "dark" : "light")
      : value;
    if (nextTheme === resolvedTheme) play("radio");
    else play(nextTheme === "dark" ? "theme-dark" : "theme-light");
    changeAppearance(value);
  }
  return (
    <div className={`appearance-control${compact ? " appearance-control--compact" : ""}`} style={{ "--appearance-index": selectedIndex }} role="group" aria-label="Appearance">
      {options.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          className={appearance === value ? "appearance-option is-selected" : "appearance-option"}
          aria-pressed={appearance === value}
          aria-label={`${label} appearance`}
          title={`${label} appearance`}
          data-sound-managed="true"
          onClick={() => selectAppearance(value)}
        >
          <Icon aria-hidden="true" />
          {!compact && <span>{label}</span>}
        </button>
      ))}
    </div>
  );
}
