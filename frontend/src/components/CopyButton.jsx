import { useState } from "react";
import { Copy, Check } from "lucide-react";

export default function CopyButton({ text, className = "btn btn-ghost btn-sm" }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable — silently ignore, nothing to save the user from.
    }
  }

  return (
    <button className={className} onClick={handleCopy} disabled={!text}>
      {copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy"}
    </button>
  );
}
