import { useEffect, useRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useSounds } from "../context/SoundContext";

const TOUCH_NAV_MS = 190;
const MOVE_CANCEL_PX = 12;

export default function AnimatedNavLink({ to, icon: Icon, children, className = "", end = false, ...props }) {
  const linkRef = useRef(null);
  const touchRef = useRef(null);
  const timerRef = useRef(null);
  const navigate = useNavigate();
  const { play } = useSounds();

  useEffect(() => {
    const link = linkRef.current;
    if (!link) return undefined;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const clearMagnet = () => {
      link.style.removeProperty("--mag-x");
      link.style.removeProperty("--mag-y");
    };
    const onMove = (event) => {
      if (event.pointerType === "touch") {
        const gesture = touchRef.current;
        if (gesture && event.pointerId === gesture.pointerId && (Math.abs(event.clientX - gesture.x) > MOVE_CANCEL_PX || Math.abs(event.clientY - gesture.y) > MOVE_CANCEL_PX)) {
          gesture.cancelled = true;
          link.classList.remove("is-touch-activating");
        }
        return;
      }
      if (!link.matches(":hover") || !finePointer.matches || reducedMotion.matches || document.documentElement.dataset.motion === "off") return;
      const bounds = link.getBoundingClientRect();
      link.style.setProperty("--mag-x", `${(event.clientX - bounds.left - bounds.width / 2) * 0.055}px`);
      link.style.setProperty("--mag-y", `${(event.clientY - bounds.top - bounds.height / 2) * 0.055}px`);
    };
    const onCancel = (event) => {
      if (touchRef.current?.pointerId !== event.pointerId) return;
      touchRef.current = null;
      link.classList.remove("is-touch-activating");
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    };
    link.addEventListener("pointermove", onMove);
    window.addEventListener("pointermove", onMove, { passive: true });
    link.addEventListener("pointerleave", clearMagnet);
    link.addEventListener("pointercancel", onCancel);
    window.addEventListener("pointercancel", onCancel);
    return () => {
      link.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointermove", onMove);
      link.removeEventListener("pointerleave", clearMagnet);
      link.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("pointercancel", onCancel);
      clearMagnet();
    };
  }, []);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  useEffect(() => {
    const cancelPending = () => {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
      touchRef.current = null;
      linkRef.current?.classList.remove("is-touch-activating");
    };
    window.addEventListener("popstate", cancelPending);
    return () => window.removeEventListener("popstate", cancelPending);
  }, []);

  function onPointerDown(event) {
    if (event.pointerType !== "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "off") return;
    touchRef.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, cancelled: false };
    linkRef.current?.classList.add("is-touch-activating");
    props.onPointerDown?.(event);
  }

  function onPointerCancel(event) {
    touchRef.current = null;
    linkRef.current?.classList.remove("is-touch-activating");
    props.onPointerCancel?.(event);
    window.clearTimeout(timerRef.current);
    timerRef.current = null;
  }

  function onClick(event) {
    props.onClick?.(event);
    if (event.defaultPrevented) return;
    const gesture = touchRef.current;
    if (!gesture) { play("navigation"); return; }
    event.preventDefault();
    touchRef.current = null;
    if (gesture.cancelled) {
      linkRef.current?.classList.remove("is-touch-activating");
      return;
    }
    play("navigation");
    if (timerRef.current !== null) return;
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      linkRef.current?.classList.remove("is-touch-activating");
      navigate(to);
    }, TOUCH_NAV_MS);
  }

  return (
    <NavLink
      {...props}
      ref={linkRef}
      to={to}
      end={end}
      onPointerDown={onPointerDown}
      onPointerCancel={onPointerCancel}
      onClick={onClick}
      className={({ isActive }) => ["animated-nav-link", isActive ? "is-active" : "", className].filter(Boolean).join(" ")}
    >
      {Icon && <Icon className="animated-nav-link__icon" aria-hidden="true" strokeWidth={1.8} />}
      <span className="animated-nav-link__label">{children}</span>
    </NavLink>
  );
}
