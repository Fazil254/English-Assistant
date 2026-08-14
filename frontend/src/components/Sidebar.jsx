import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Languages,
  SpellCheck2,
  Sparkles,
  Settings as SettingsIcon,
} from "lucide-react";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/translator", label: "Translator", icon: Languages },
  { to: "/checker", label: "Text Checker", icon: SpellCheck2 },
  { to: "/prompt-generator", label: "Prompt Generator", icon: Sparkles },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="mark">Assistant</span>
        <span className="tag">EN</span>
      </div>

      <div className="nav-group-label">Tools</div>
      {links.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
        >
          <Icon /> {label}
        </NavLink>
      ))}

      <div className="nav-group-label">Preferences</div>
      <NavLink to="/settings" className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
        <SettingsIcon /> Settings
      </NavLink>
    </aside>
  );
}
