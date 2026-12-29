import { useEffect, useRef, useState } from "react";
import { Copy, Check } from "lucide-react";
import { useSounds } from "../context/SoundContext";

export default function CopyButton({ text, className = "btn btn-ghost btn-sm" }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef(null);
  const button = useRef(null);
  const { play } = useSounds();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function handleCopy() {
    if (!text) return;
    try {
      const selection = window.getSelection?.();
      const selectedText = selection?.toString();
      const selectedNode = selection?.rangeCount ? selection.getRangeAt(0).commonAncestorContainer : null;
      const container = button.current?.closest(".card, .dashboard-tool, .quick-check-panel, .translator-editor");
      const inside = selectedNode && container?.contains(selectedNode.nodeType === Node.TEXT_NODE ? selectedNode.parentElement : selectedNode);
      await navigator.clipboard.writeText(inside && selectedText?.trim() ? selectedText : text);
      setCopied(true);
      setFailed(false);
      play("copy");
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setFailed(true);
      play("error");
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setFailed(false), 2200);
    }
  }

  return <>
    <button ref={button} className={className} data-sound-managed="true" onClick={handleCopy} disabled={!text}>
      <span className="btn-content">{copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />} {copied ? "Copied" : failed ? "Copy unavailable" : "Copy"}</span>
    </button>
    <span className="sr-only" aria-live="polite">{copied ? "Copied to clipboard." : failed ? "Clipboard access is unavailable." : ""}</span>
  </>;
}
