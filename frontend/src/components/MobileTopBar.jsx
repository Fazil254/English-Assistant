import { useNavigate, useLocation } from "react-router-dom";

const pages = [
  { to: "/", label: "Dashboard" },
  { to: "/translator", label: "Translator" },
  { to: "/checker", label: "Text Checker" },
  { to: "/prompt-generator", label: "Prompt Generator" },
  { to: "/settings", label: "Settings" },
];

export default function MobileTopBar() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="mobile-topbar">
      <strong style={{ fontFamily: "var(--font-display)" }}>Assistant</strong>
      <select value={location.pathname} onChange={(e) => navigate(e.target.value)}>
        {pages.map((p) => (
          <option key={p.to} value={p.to}>{p.label}</option>
        ))}
      </select>
    </div>
  );
}
