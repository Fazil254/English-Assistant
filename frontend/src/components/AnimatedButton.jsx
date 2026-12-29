import { useEffect, useRef } from "react";
import { useSounds } from "../context/SoundContext";

export default function AnimatedButton({ children, icon: Icon, variant = "primary", className = "", loading = false, disabled = false, type = "button", ...props }) {
  const buttonRef = useRef(null);
  const pointerPlayedRef = useRef(false);
  const { play } = useSounds();
  const onClick = props.onClick;
  const onPointerDown = props.onPointerDown;
  const onPointerCancel = props.onPointerCancel;
  const handleClick = (event) => {
    if (disabled || loading || event.defaultPrevented) { pointerPlayedRef.current = false; return; }
    const pointerAlreadyPlayed = event.detail > 0 && pointerPlayedRef.current;
    pointerPlayedRef.current = false;
    if (!pointerAlreadyPlayed) play(variant === "primary" ? "primary" : "secondary");
    onClick?.(event);
  };
  const handlePointerDown = (event) => {
    if (event.button === 0 && !disabled && !loading) {
      pointerPlayedRef.current = true;
      play(variant === "primary" ? "primary" : "secondary");
    }
    onPointerDown?.(event);
  };
  const handlePointerCancel = (event) => {
    pointerPlayedRef.current = false;
    onPointerCancel?.(event);
  };

  useEffect(() => {
    const button = buttonRef.current;
    if (!button) return undefined;
    const reset = () => {
      button.style.removeProperty("--mag-x");
      button.style.removeProperty("--mag-y");
      button.style.removeProperty("--fill-x");
      button.style.removeProperty("--fill-drift");
      button.style.setProperty("--reflection-opacity", "0");
    };
    const onMove = (event) => {
      if (event.pointerType === "touch") return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "off") {
        reset();
        return;
      }
      const bounds = button.getBoundingClientRect();
      const pointerX = event.clientX - bounds.left;
      const pointerY = event.clientY - bounds.top;
      const fillPosition = (pointerX / bounds.width) * 100;
      button.style.setProperty("--mag-x", `${(pointerX - bounds.width / 2) * 0.045}px`);
      button.style.setProperty("--mag-y", `${(pointerY - bounds.height / 2) * 0.045}px`);
      button.style.setProperty("--fill-x", `${fillPosition}%`);
      button.style.setProperty("--fill-drift", `${(fillPosition - 50) * 0.12}px`);
      button.style.setProperty("--pointer-x", `${pointerX}px`);
      button.style.setProperty("--pointer-y", `${pointerY}px`);
      button.style.setProperty("--reflection-opacity", "1");
    };
    button.addEventListener("pointermove", onMove);
    button.addEventListener("pointerleave", reset);
    button.addEventListener("pointercancel", reset);
    return () => {
      button.removeEventListener("pointermove", onMove);
      button.removeEventListener("pointerleave", reset);
      button.removeEventListener("pointercancel", reset);
      reset();
    };
  }, []);

  return (
    <button {...props} onClick={handleClick} onPointerDown={handlePointerDown} onPointerCancel={handlePointerCancel} ref={buttonRef} type={type} className={`animated-button animated-button--${variant} ${className}`.trim()} disabled={disabled || loading}>
      <span className="animated-button__reflection" aria-hidden="true" />
      <span className="animated-button__content">
        {loading ? <span className="spinner" aria-hidden="true" /> : Icon ? <Icon aria-hidden="true" /> : null}
        {children}
      </span>
    </button>
  );
}
