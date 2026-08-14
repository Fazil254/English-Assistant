import { Link } from "react-router-dom";
import { Languages, SpellCheck2, Sparkles, ArrowRight } from "lucide-react";

const quickTools = [
  {
    to: "/translator",
    label: "Translator",
    desc: "English ⇄ Malayalam, instantly.",
    icon: Languages,
  },
  {
    to: "/checker",
    label: "Text Checker",
    desc: "Fix spelling and grammar in one box.",
    icon: SpellCheck2,
  },
  {
    to: "/prompt-generator",
    label: "Prompt Generator",
    desc: "Turn a rough idea into a structured AI prompt.",
    icon: Sparkles,
  },
];

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  return (
    <>
      <div className="page-header">
        <div className="page-eyebrow">Workspace</div>
        <h1>{greeting()}.</h1>
        <p>Three tools. No clutter. Pick one below.</p>
      </div>

      <div className="quick-grid quick-grid-lg">
        {quickTools.map(({ to, label, desc, icon: Icon }) => (
          <Link key={to} to={to} className="quick-card quick-card-lg">
            <Icon />
            <div className="qc-title">{label}</div>
            <div className="qc-desc">{desc}</div>
            <span className="qc-arrow"><ArrowRight size={15} /></span>
          </Link>
        ))}
      </div>
    </>
  );
}
