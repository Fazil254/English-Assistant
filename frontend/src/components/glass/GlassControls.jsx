import { useId } from "react";
import { Check } from "lucide-react";
import { useSounds } from "../../context/SoundContext";

export function GlassRadio({ name, value, checked, onChange, children, disabled = false, sound = true }) {
  const { play } = useSounds();
  return <label className={`glass-choice${checked ? " is-selected" : ""}${disabled ? " is-disabled" : ""}`}>
    <input type="radio" name={name} value={value} checked={checked} disabled={disabled} onChange={() => { if (sound) play("radio"); onChange?.(value); }} />
    <span className="glass-choice__indicator" aria-hidden="true" />
    <span>{children}</span>
  </label>;
}

export function GlassCheckbox({ checked, onChange, children, disabled = false }) {
  const { play } = useSounds();
  return <label className={`glass-choice glass-choice--checkbox${checked ? " is-selected" : ""}${disabled ? " is-disabled" : ""}`}>
    <input type="checkbox" checked={checked} disabled={disabled} onChange={(event) => { play(event.target.checked ? "toggle-on" : "toggle-off"); onChange?.(event.target.checked); }} />
    <span className="glass-choice__indicator" aria-hidden="true">{checked && <Check />}</span>
    <span>{children}</span>
  </label>;
}

export function GlassToggle({ checked, onChange, label, description, disabled = false, sound = true }) {
  const { play } = useSounds();
  return <div className={`glass-toggle-field${disabled ? " is-disabled" : ""}`}>
    {(label || description) && <span className="glass-toggle-field__copy">{label && <strong>{label}</strong>}{description && <small>{description}</small>}</span>}
    <button type="button" className="glass-toggle" data-sound-managed="true" role="switch" aria-checked={checked} aria-label={label || "Toggle"} disabled={disabled} onClick={() => { if (sound) play(checked ? "toggle-off" : "toggle-on"); onChange?.(!checked); }}>
      <span className="glass-toggle__thumb" aria-hidden="true" />
    </button>
  </div>;
}

export function GlassSegmented({ options, value, onChange, label, role = "group" }) {
  const id = useId();
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));
  const { play } = useSounds();
  function choose(option) {
    if (option.disabled || option.value === value) return;
    play("radio");
    onChange?.(option.value);
  }
  function handleKeyDown(event, index) {
    let next = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % options.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + options.length) % options.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = options.length - 1;
    else return;
    event.preventDefault();
    const enabled = options[next];
    if (enabled && !enabled.disabled) {
      choose(enabled);
      document.getElementById(`${id}-${enabled.value}`)?.focus();
    }
  }
  return <div className="glass-segmented" role={role} aria-label={label} style={{ "--segment-count": options.length, "--segment-index": selectedIndex, "--segment-item-width": `calc((100% - ${10 + Math.max(0, options.length - 1) * 4}px) / ${Math.max(1, options.length)})` }}>
    <span className="glass-segmented__indicator" aria-hidden="true" />
    {options.map((option, index) => <button id={`${id}-${option.value}`} data-sound-managed="true" type="button" key={option.value} role={role === "tablist" ? "tab" : undefined} aria-pressed={role === "tablist" ? undefined : value === option.value} aria-selected={role === "tablist" ? value === option.value : undefined} tabIndex={value === option.value ? 0 : -1} disabled={option.disabled} className={value === option.value ? "is-selected" : ""} onClick={() => choose(option)} onKeyDown={(event) => handleKeyDown(event, index)}>{option.label}</button>)}
  </div>;
}

export function GlassSlider({ label, value, onChange, min = 0, max = 100, step = 1, suffix = "%", disabled = false }) {
  const id = useId();
  const percent = max === min ? 0 : ((value - min) / (max - min)) * 100;
  return <label className={`glass-slider${disabled ? " is-disabled" : ""}`} htmlFor={id} style={{ "--slider-value": `${percent}%` }}>
    <span className="glass-slider__label">{label}<output>{value}{suffix}</output></span>
    <input id={id} type="range" min={min} max={max} step={step} value={value} disabled={disabled} onChange={(event) => onChange?.(Number(event.target.value))} />
  </label>;
}
