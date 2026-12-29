import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useSounds } from "../../context/SoundContext";

function useDialogFocus(open, onClose, dialogRef) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    const dialog = dialogRef.current;
    const focusables = () => [...(dialog?.querySelectorAll("a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex='-1'])") || [])].filter((item) => !item.hasAttribute("hidden") && item.getAttribute("aria-hidden") !== "true");
    const frame = window.requestAnimationFrame(() => (focusables()[0] || dialog)?.focus());
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event) => {
      if (event.key === "Escape") { event.preventDefault(); closeRef.current?.(); return; }
      if (event.key !== "Tab") return;
      const items = focusables();
      if (!items.length) { event.preventDefault(); dialog?.focus(); return; }
      const first = items[0]; const last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog?.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || !dialog?.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = oldOverflow;
      document.removeEventListener("keydown", onKeyDown, true);
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, [open, dialogRef]);
}

function GlassOverlay({ open, onClose, title, description, children, className = "", labelId, descriptionId, closeLabel, sheet = false }) {
  const id = useId();
  const dialogRef = useRef(null);
  const [present, setPresent] = useState(open);
  const [closing, setClosing] = useState(false);
  const { play } = useSounds();
  function dismiss() {
    if (!open) return;
    play("dropdown-close");
    onClose?.();
  }
  useDialogFocus(open, dismiss, dialogRef);
  useEffect(() => {
    if (open) {
      setPresent(true);
      setClosing(false);
      return undefined;
    }
    if (!present) return undefined;
    const reduced = document.documentElement.dataset.motion === "off" || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced) {
      setPresent(false);
      setClosing(false);
      return undefined;
    }
    setClosing(true);
    const timeout = window.setTimeout(() => {
      setPresent(false);
      setClosing(false);
    }, sheet ? 350 : 310);
    return () => window.clearTimeout(timeout);
  }, [open, present, sheet]);

  if (!present || typeof document === "undefined") return null;
  const titleId = labelId || `${id}-title`;
  const detailsId = descriptionId || (description ? `${id}-description` : undefined);
  return createPortal(
    <div className={`glass-overlay${sheet ? " glass-overlay--sheet" : ""}${closing ? " is-closing" : ""}`} aria-hidden={!open} inert={!open} onMouseDown={(event) => { if (open && event.target === event.currentTarget) dismiss(); }}>
      <section ref={dialogRef} className={`glass-dialog${sheet ? " glass-bottom-sheet" : ""} ${className}`.trim()} role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={detailsId} tabIndex={-1}>
        <header className="glass-dialog__header"><div><h2 id={titleId}>{title}</h2>{description && <p id={detailsId}>{description}</p>}</div><button type="button" data-sound-managed="true" className="glass-icon-button" aria-label={closeLabel || "Close dialog"} onClick={dismiss}><X aria-hidden="true" /></button></header>
        <div className="glass-dialog__body">{children}</div>
      </section>
    </div>, document.body,
  );
}

export function GlassModal(props) { return <GlassOverlay {...props} />; }
export function GlassBottomSheet(props) { return <GlassOverlay {...props} sheet />; }
