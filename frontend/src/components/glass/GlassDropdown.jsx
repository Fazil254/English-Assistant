import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { useSounds } from "../../context/SoundContext";

export default function GlassDropdown({ label, options, value, onChange, disabled = false }) {
  const id = useId();
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const itemRefs = useRef([]);
  const [open, setOpen] = useState(false);
  const { play } = useSounds();
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));
  const [activeIndex, setActiveIndex] = useState(selectedIndex);
  useEffect(() => setActiveIndex(selectedIndex), [selectedIndex]);
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (rootRef.current?.contains(event.target)) return;
      const clickWillSound = Boolean(event.target.closest?.("button, a, [role='button']"));
      close(false, !clickWillSound);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [open]);
  function close(restore = true, sound = true) {
    if (!open) return;
    if (sound) play("dropdown-close");
    setOpen(false);
    if (restore) window.requestAnimationFrame(() => triggerRef.current?.focus());
  }
  function openMenu() {
    if (open) return;
    play("dropdown-open");
    setActiveIndex(selectedIndex);
    setOpen(true);
  }
  function select(option) { if (option.disabled) return; onChange?.(option.value); close(); }
  function onTriggerKeyDown(event) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault(); openMenu();
      const next = event.key === "ArrowDown" ? selectedIndex : Math.max(0, selectedIndex - 1);
      setActiveIndex(next); window.requestAnimationFrame(() => itemRefs.current[next]?.focus());
    } else if ((event.key === "Enter" || event.key === " ") && !open) {
      event.preventDefault(); openMenu();
      window.requestAnimationFrame(() => itemRefs.current[selectedIndex]?.focus());
    } else if (event.key === "Escape" && open) { event.preventDefault(); close(); }
  }
  function onMenuKeyDown(event, index) {
    if (event.key === "Escape") { event.preventDefault(); close(); return; }
    if (event.key === "Tab") { close(false); return; }
    let next = index;
    if (event.key === "ArrowDown") next = (index + 1) % options.length;
    else if (event.key === "ArrowUp") next = (index - 1 + options.length) % options.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = options.length - 1;
    else return;
    event.preventDefault(); setActiveIndex(next); itemRefs.current[next]?.focus();
  }
  return <div className={`glass-dropdown${open ? " is-open" : ""}`} ref={rootRef}>
    <button ref={triggerRef} data-sound-managed="true" type="button" className="glass-dropdown__trigger" aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-options`} disabled={disabled} onClick={() => { if (open) close(); else openMenu(); }} onKeyDown={onTriggerKeyDown}>
      <span><small>{label}</small><strong>{options[selectedIndex]?.label}</strong></span><ChevronDown aria-hidden="true" />
    </button>
    <div className="glass-dropdown__menu" id={`${id}-options`} role="listbox" aria-label={label} aria-hidden={!open} inert={!open}>
      {options.map((option, index) => <button ref={(element) => { itemRefs.current[index] = element; }} key={option.value} data-sound-managed="true" type="button" role="option" aria-selected={value === option.value} disabled={option.disabled} tabIndex={open && activeIndex === index ? 0 : -1} className={value === option.value ? "is-selected" : ""} onClick={() => select(option)} onKeyDown={(event) => onMenuKeyDown(event, index)}>
        <span>{option.label}</span>{value === option.value && <Check aria-hidden="true" />}
      </button>)}
    </div>
  </div>;
}
