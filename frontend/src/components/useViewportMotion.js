import { useEffect, useRef, useState } from "react";

/** Tracks entry for one-shot reveals and visibility for pausing decorative motion. */
export default function useViewportMotion({ once = false } = {}) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const reduceMotion = document.documentElement.dataset.motion === "off"
      || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduceMotion || typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      setHasEntered(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setIsVisible(entry.isIntersecting);
      if (entry.isIntersecting) setHasEntered(true);
      if (once && entry.isIntersecting) observer.unobserve(node);
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [once]);

  return { ref, isVisible, hasEntered };
}
